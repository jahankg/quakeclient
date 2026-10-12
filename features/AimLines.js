/// <reference types="../../CTAutocomplete" />
/// <reference lib="es2015" />

import config from '../config';
import { angleDiff, getEnemies, getRenderPos, getX, getY, getZ, getYaw, getPitch, getEyeHeight } from './Utils';

const GL11          = Java.type('org.lwjgl.opengl.GL11');
const GlStateManager = Java.type('net.minecraft.client.renderer.GlStateManager');

// Scan players once per tick instead of every frame
let enemyCache = [];
register('tick', () => {
    enemyCache = (config.aimLinesEnabled && World.getWorld()) ? getEnemies() : [];
});

// Direction vector from entity look angles (Minecraft convention)
function lookDir(yawDeg, pitchDeg) {
    const yr = yawDeg   * Math.PI / 180;
    const pr = pitchDeg * Math.PI / 180;
    return {
        x: -Math.sin(yr) * Math.cos(pr),
        y: -Math.sin(pr),
        z:  Math.cos(yr) * Math.cos(pr),
    };
}

// FOV from entity's eyes toward a world point
function entityFovTo(entity, tx, ty, tz) {
    const ex  = getX(entity);
    const ey  = getY(entity) + getEyeHeight(entity);
    const ez  = getZ(entity);
    const dx  = tx - ex, dy = ty - ey, dz = tz - ez;
    const h   = Math.sqrt(dx * dx + dz * dz);
    const tYaw   = Math.atan2(-dx, dz) * (180 / Math.PI);
    const tPitch = -Math.atan2(dy, h)  * (180 / Math.PI);
    const dy2 = Math.abs(angleDiff(tYaw, getYaw(entity)));
    const dp2 = Math.abs(tPitch - getPitch(entity));
    return Math.sqrt(dy2 * dy2 + dp2 * dp2);
}

register('renderWorld', (partialTicks) => {
    if (!config.aimLinesEnabled || !World.getWorld()) return;

    const LINE_LEN = 6; // blocks
    const DANGER_FOV = 20; // degrees — "looking at me"

    const px = Player.getX();
    const py = Player.getY() + 0.1;
    const pz = Player.getZ();

    GL11.glLineWidth(2);
    GlStateManager.func_179090_x(); // disableTexture2D
    GlStateManager.func_179097_i(); // disableDepth

    for (const e of enemyCache) {
        const pos = getRenderPos(e, partialTicks);
        const ex = pos.x;
        const ey = pos.y + getEyeHeight(e);
        const ez = pos.z;

        const dir  = lookDir(getYaw(e), getPitch(e));
        const ex2  = ex + dir.x * LINE_LEN;
        const ey2  = ey + dir.y * LINE_LEN;
        const ez2  = ez + dir.z * LINE_LEN;

        const danger = entityFovTo(e, px, py, pz) < DANGER_FOV;

        // Red if aimed at us, yellow otherwise
        const r = 1.0, g = danger ? 0.0 : 0.85, b = 0.0;

        Tessellator.begin(3, false).colorize(r, g, b, danger ? 0.95 : 0.55);
        Tessellator.pos(ex,  ey,  ez);
        Tessellator.pos(ex2, ey2, ez2);
        Tessellator.draw();
    }

    GlStateManager.func_179126_j(); // enableDepth
    GlStateManager.func_179098_w(); // enableTexture2D
    GL11.glLineWidth(1);
});
