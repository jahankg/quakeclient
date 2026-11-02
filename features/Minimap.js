/// <reference types="../../CTAutocomplete" />
/// <reference lib="es2015" />

import config from '../config';
import { getEnemies, getX, getZ, getYaw, getName } from './Utils';

// ── Position (drag in /qc map, saved to data.json) ────────────────────────────
const MODULE = 'QuakeClient';
const DATA   = 'data.json';

const pos = (() => {
    try { return Object.assign({ x: 10, y: 40 }, JSON.parse(FileLib.read(MODULE, DATA) || '{}').minimap); }
    catch (e) { return { x: 10, y: 40 }; }
})();

function savePos() {
    FileLib.write(MODULE, DATA, JSON.stringify({ minimap: pos }, null, 4));
}

export const mapGui = new Gui();
let dragOffset = null;

mapGui.registerClicked((mx, my, button) => {
    const size = config.minimapSize;
    if (button === 0 && mx >= pos.x && mx <= pos.x + size && my >= pos.y && my <= pos.y + size) {
        dragOffset = { x: mx - pos.x, y: my - pos.y };
    }
});
mapGui.registerMouseDragged((mx, my) => {
    if (!dragOffset) return;
    pos.x = Math.max(0, Math.min(Renderer.screen.getWidth()  - config.minimapSize, mx - dragOffset.x));
    pos.y = Math.max(0, Math.min(Renderer.screen.getHeight() - config.minimapSize, my - dragOffset.y));
});
mapGui.registerMouseReleased(() => { dragOffset = null; });
mapGui.registerClosed(() => { dragOffset = null; savePos(); });
mapGui.registerDraw(() => {
    drawMap(true);
    Renderer.drawString('§7Drag the minimap, then press §fEsc', pos.x, pos.y + config.minimapSize + 4);
});

// ── Helpers ───────────────────────────────────────────────────────────────────

// Project world-space offset (dx, dz) to minimap pixel offset.
// Minimap is player-facing-up: player's forward direction points to top of map.
function worldToMap(dx, dz, playerYawDeg, halfSize, range) {
    const yr  = playerYawDeg * Math.PI / 180;
    // dot with player's right and forward vectors
    const mapX =  dx * Math.cos(yr) + dz * Math.sin(yr);   // right
    const mapZ = -dx * Math.sin(yr) + dz * Math.cos(yr);   // forward (up on screen)
    const scale = halfSize / range;
    return {
        sx: mapX * scale,
        sy: -mapZ * scale, // screen Y grows downward, map "up" = negative sy
    };
}

// Draw a filled square using Renderer
function dot(color, cx, cy, r) {
    Renderer.drawRect(color, cx - r, cy - r, r * 2, r * 2);
}

// Draw a 1-px line via a sequence of dots (no GL11 needed)
function mapLine(color, x1, y1, x2, y2) {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
    if (steps === 0) return;
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        Renderer.drawRect(color, Math.round(x1 + (x2 - x1) * t), Math.round(y1 + (y2 - y1) * t), 1, 1);
    }
}

// ── Scoreboard ────────────────────────────────────────────────────────────────

function getScoreboardEntries() {
    try {
        // Sidebar lines, highest score first
        return Scoreboard.getLines(true)
            .map(s => ({ name: s.getName(), score: s.getPoints() }))
            .filter(s => !ChatLib.removeFormatting(s.name).startsWith('#'));
    } catch (e) {
        return [];
    }
}

// ── Render ────────────────────────────────────────────────────────────────────

register('renderOverlay', () => {
    if (!config.minimapEnabled || !World.getWorld()) return;
    if (mapGui.isOpen()) return; // drawn by the edit GUI instead
    drawMap(false);
});

function drawMap(editing) {
    const size     = config.minimapSize;
    const range    = config.minimapRange;
    const half     = size / 2;
    const ox       = pos.x; // top-left of map
    const oy       = pos.y;
    const cx       = ox + half;     // center X
    const cy       = oy + half;     // center Y

    const playerYaw = Player.getYaw();

    // ── Background ────────────────────────────────────────────────────────────
    Renderer.drawRect(Renderer.color(0, 0, 0, 180), ox, oy, size, size);
    // Border
    Renderer.drawRect(Renderer.color(80, 80, 80, 220), ox,          oy,          size, 1);
    Renderer.drawRect(Renderer.color(80, 80, 80, 220), ox,          oy + size - 1, size, 1);
    Renderer.drawRect(Renderer.color(80, 80, 80, 220), ox,          oy,          1,    size);
    Renderer.drawRect(Renderer.color(80, 80, 80, 220), ox + size - 1, oy,        1,    size);

    // North tick (always top-center after rotation)
    Renderer.drawRect(Renderer.color(200, 200, 200, 150), cx - 1, oy, 2, 4);

    // ── Enemies ───────────────────────────────────────────────────────────────
    const enemies = World.getWorld() ? getEnemies() : [];

    for (const e of enemies) {
        const dx = getX(e) - Player.getX();
        const dz = getZ(e) - Player.getZ();
        const { sx, sy } = worldToMap(dx, dz, playerYaw, half, range);

        // Clamp to map bounds (with 3px margin)
        const ex = Math.max(ox + 3, Math.min(ox + size - 3, cx + sx));
        const ey = Math.max(oy + 3, Math.min(oy + size - 3, cy + sy));

        const dist  = Math.sqrt(dx * dx + dz * dz);
        const color = dist < config.espNearDist
            ? Renderer.color(255, 140, 0, 255)
            : Renderer.color(255, 60,  60, 255);

        dot(color, ex, ey, 3);

        // Aim direction arrow (10 px long on map)
        const eyawRad   = getYaw(e) * Math.PI / 180;
        const eyawWorld = { x: -Math.sin(eyawRad), z: Math.cos(eyawRad) };
        const { sx: asx, sy: asy } = worldToMap(eyawWorld.x * 8, eyawWorld.z * 8, playerYaw, half, range);
        const ax2 = ex + asx, ay2 = ey + asy;

        // Clamp arrow endpoint too
        const ax2c = Math.max(ox + 1, Math.min(ox + size - 1, ax2));
        const ay2c = Math.max(oy + 1, Math.min(oy + size - 1, ay2));
        mapLine(Renderer.color(255, 255, 100, 200), ex, ey, ax2c, ay2c);

        // Name tag above dot
        const name = getName(e);
        Renderer.drawString(name, ex - Renderer.getStringWidth(name) / 2, ey - 10);
    }

    // ── Player dot (center) ───────────────────────────────────────────────────
    dot(Renderer.color(100, 220, 255, 255), cx, cy, 3);

    // ── Scoreboard below map ──────────────────────────────────────────────────
    if (config.minimapScoreboard && !editing) {
        const entries = getScoreboardEntries();
        const sbTop   = oy + size + 4;
        const sbW     = size;

        const shown   = entries.slice(0, 10);
        Renderer.drawRect(Renderer.color(0, 0, 0, 160), ox, sbTop, sbW, 12 + shown.length * 10);

        // Title
        Renderer.drawString('§eKills', ox + 4, sbTop + 2);

        shown.forEach(function(entry, idx) {
            const lineY = sbTop + 12 + idx * 10;
            const label = '§7' + (idx + 1) + '. §f' + entry.name + ' §a' + entry.score;
            Renderer.drawString(label, ox + 4, lineY);
        });
    }
}

export function resetPos() {
    pos.x = 10;
    pos.y = 40;
    savePos();
}

// Open minimap edit mode via command
export function openEdit() { mapGui.open(); }
