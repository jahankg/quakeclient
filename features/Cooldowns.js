/// <reference types="../../CTAutocomplete" />
/// <reference lib="es2015" />

import config from '../config';
import { state } from './State';

const RAILGUN_CD = 1050; // ms
const DASH_CD    = 2000; // ms

// Draw two horizontal bars below the crosshair.
// Each bar fills left-to-right as the cooldown expires.

register('renderOverlay', () => {
    if (!config.cooldownBarsEnabled || !World.getWorld()) return;

    const sw   = Renderer.screen.getWidth();
    const sh   = Renderer.screen.getHeight();
    const now  = Date.now();

    const BAR_W  = 60;
    const BAR_H  = 4;
    const GAP    = 3;  // gap between bars
    const OFFSET = 14; // pixels below crosshair center

    const bx = Math.floor(sw / 2 - BAR_W / 2);
    const by = Math.floor(sh / 2 + OFFSET);

    // ── Railgun bar ───────────────────────────────────────────────────────────
    const gunPct  = Math.min(1, (now - state.lastShot) / RAILGUN_CD);
    const gunFill = Math.floor(BAR_W * gunPct);
    const gunReady = gunPct >= 1;

    Renderer.drawRect(Renderer.color(0, 0, 0, 140),   bx, by,          BAR_W, BAR_H);
    Renderer.drawRect(
        gunReady ? Renderer.color(100, 255, 100, 220) : Renderer.color(220, 80, 80, 220),
        bx, by, gunFill, BAR_H
    );
    Renderer.drawString('§fGun', bx - 22, by - 1);

    // ── Dash bar ──────────────────────────────────────────────────────────────
    const dashPct  = Math.min(1, (now - state.lastDash) / DASH_CD);
    const dashFill = Math.floor(BAR_W * dashPct);
    const dashReady = dashPct >= 1;
    const dy = by + BAR_H + GAP;

    Renderer.drawRect(Renderer.color(0, 0, 0, 140),    bx, dy,           BAR_W, BAR_H);
    Renderer.drawRect(
        dashReady ? Renderer.color(100, 200, 255, 220) : Renderer.color(80, 120, 220, 220),
        bx, dy, dashFill, BAR_H
    );
    Renderer.drawString('§fDash', bx - 26, dy - 1);
});
