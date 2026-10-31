/// <reference types="../../CTAutocomplete" />
/// <reference lib="es2015" />

import config from '../config';
import {
    getEnemies, getAnglesTo, angleDiff, distanceTo, hasLineOfSight, rightClick, isGuiOpen,
    getX, getY, getZ, getLastX, getLastY, getLastZ, getYaw, getPitch, getId, setRotation,
} from './Utils';
import * as ServerRotation from './ServerRotation';
import { state } from './State';

const SHOOT_CD = 1050;
const FEET_Y   = 0.1;
const TORSO_Y  = 0.9;
const HIST_LEN = 5; // ticks of position history for velocity averaging

let lastShot       = 0;
let lockedTargetId = null;

// Per-entity position history: entityId (int) → [{x,y,z}, ...]
const posHistory = new Map();

// ── Velocity averaging ────────────────────────────────────────────────────────

function updateHistory(entity) {
    const id = getId(entity);
    if (!posHistory.has(id)) posHistory.set(id, []);
    const hist = posHistory.get(id);
    hist.push({ x: getX(entity), y: getY(entity), z: getZ(entity) });
    if (hist.length > HIST_LEN) hist.shift();
}

function getAvgVelocity(entity) {
    const id   = getId(entity);
    const hist = posHistory.get(id);
    if (!hist || hist.length < 2) {
        return {
            vx: getX(entity) - getLastX(entity),
            vy: getY(entity) - getLastY(entity),
            vz: getZ(entity) - getLastZ(entity),
        };
    }
    const n = hist.length - 1;
    return {
        vx: (hist[hist.length - 1].x - hist[0].x) / n,
        vy: (hist[hist.length - 1].y - hist[0].y) / n,
        vz: (hist[hist.length - 1].z - hist[0].z) / n,
    };
}

// ── Target selection ──────────────────────────────────────────────────────────

function getFovToEntity(e) {
    const a  = getAnglesTo(getX(e), getY(e) + FEET_Y, getZ(e));
    const p  = Player.getPlayer();
    const dy = Math.abs(angleDiff(a.yaw, getYaw(p)));
    const dp = Math.abs(a.pitch - getPitch(p));
    return Math.sqrt(dy * dy + dp * dp);
}

function getBestTarget(enemies) {
    if (!enemies.length) { lockedTargetId = null; return null; }

    // Keep the current lock if it's still alive and in FOV
    if (lockedTargetId !== null) {
        const locked = enemies.find(e => getId(e) === lockedTargetId);
        if (locked && getFovToEntity(locked) < config.lockFov) return locked;
    }

    // Re-acquire: closest to crosshair within lockFov
    let best = null, bestFov = config.lockFov;
    for (const e of enemies) {
        const fov = getFovToEntity(e);
        if (fov < bestFov) { bestFov = fov; best = e; }
    }
    lockedTargetId = best ? getId(best) : null;
    return best;
}

// ── Aim point ─────────────────────────────────────────────────────────────────

// Predict future position using averaged velocity
function getLeadPos(entity) {
    if (!config.leadPredict) return { x: getX(entity), y: getY(entity), z: getZ(entity) };
    const vel = getAvgVelocity(entity);
    const t   = distanceTo(entity) / config.projSpeed;
    return {
        x: getX(entity) + vel.vx * t,
        y: getY(entity) + vel.vy * t,
        z: getZ(entity) + vel.vz * t,
    };
}

// Feet first (splash), torso fallback, null if fully blocked
function getAimY(predictedX, predictedY, predictedZ) {
    const feetY  = predictedY + FEET_Y;
    const torsoY = predictedY + TORSO_Y;
    if (hasLineOfSight(predictedX, feetY,  predictedZ)) return feetY;
    if (hasLineOfSight(predictedX, torsoY, predictedZ)) return torsoY;
    return null;
}

// ── Rotation ──────────────────────────────────────────────────────────────────

// Snap when the gap is large, smooth for micro-corrections.
// Returns {yawDiff, pitchDiff} after applying rotation.
function applyRotation(targetYaw, targetPitch) {
    const p         = Player.getPlayer();
    const yawDiff   = angleDiff(targetYaw, getYaw(p));
    const pitchDiff = targetPitch - getPitch(p);
    const gap       = Math.sqrt(yawDiff * yawDiff + pitchDiff * pitchDiff);

    if (gap > config.snapThreshold) {
        // Apply as a delta so the raw (unwrapped) yaw stays continuous
        setRotation(p, getYaw(p) + yawDiff, targetPitch);
    } else {
        const s = config.aimbotSmooth;
        setRotation(p, getYaw(p) + yawDiff * s, getPitch(p) + pitchDiff * s);
    }
    return { yawDiff, pitchDiff };
}

// Quakecraft railguns are hoes
function holdingRailgun() {
    const item = Player.getHeldItem();
    return item != null && /_hoe$/.test(item.getRegistryName());
}

// ── Main tick ─────────────────────────────────────────────────────────────────

register('tick', () => {
    if (!config.aimbotEnabled || !World.getWorld()) return;
    if (isGuiOpen()) return;

    const enemies = getEnemies();

    // Update position history for all enemies this tick
    for (const e of enemies) updateHistory(e);

    // Prune history for entities that left the game
    for (const id of posHistory.keys()) {
        if (!enemies.find(e => getId(e) === id)) posHistory.delete(id);
    }

    const target = (config.requireRailgun && !holdingRailgun()) ? null : getBestTarget(enemies);
    if (!target) {
        if (config.silentAim) ServerRotation.reset();
        return;
    }

    const lead = getLeadPos(target);
    const aimY = getAimY(lead.x, lead.y, lead.z);
    if (aimY === null) {
        if (config.silentAim) ServerRotation.reset();
        return;
    }

    const angles = getAnglesTo(lead.x, aimY, lead.z);

    if (config.silentAim) {
        ServerRotation.setRotation(angles.yaw, angles.pitch);
        const now = Date.now();
        if (config.autoTrigger && now - lastShot >= SHOOT_CD) {
            lastShot = now; state.lastShot = now;
            rightClick();
        }
    } else {
        const { yawDiff, pitchDiff } = applyRotation(angles.yaw, angles.pitch);
        if (config.autoTrigger) {
            const onTarget = Math.sqrt(yawDiff * yawDiff + pitchDiff * pitchDiff) < config.triggerFov;
            const now      = Date.now();
            if (onTarget && now - lastShot >= SHOOT_CD) {
                lastShot = now; state.lastShot = now;
                rightClick();
            }
        }
    }
});

register('worldLoad', () => {
    posHistory.clear();
    lockedTargetId = null;
    lastShot = 0;
});
