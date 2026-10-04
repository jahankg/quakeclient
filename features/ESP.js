/// <reference types="../../CTAutocomplete" />
/// <reference lib="es2015" />

import RenderLib from 'RenderLib';
import config from '../config';
import { getEnemies, getRenderPos, distanceTo } from './Utils';

const W = 0.6;
const H = 1.8;

// Cache updated on tick so renderWorld (60+ fps) doesn't scan playerEntities every frame
let enemyCache = [];
register('tick', () => {
    if (config.espEnabled && World.getWorld()) enemyCache = getEnemies();
    else enemyCache = [];
});

register('renderWorld', (partialTicks) => {
    if (!config.espEnabled || !World.getWorld()) return;

    for (const e of enemyCache) {
        const pos  = getRenderPos(e, partialTicks);
        const dist = distanceTo(e);

        const color = dist < config.espNearDist ? config.espColorNear : config.espColorFar;
        const r = color.getRed()   / 255;
        const g = color.getGreen() / 255;
        const b = color.getBlue()  / 255;
        const a = color.getAlpha() / 255;

        RenderLib.drawEspBox(pos.x, pos.y, pos.z, W, H, r, g, b, a, true);

        Tessellator.drawString(
            e.getName() + ' §7' + Math.floor(dist) + 'm',
            pos.x, pos.y + H + 0.25, pos.z,
            Renderer.WHITE, true, 1, true
        );
    }
});
