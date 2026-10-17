/// <reference types="../../CTAutocomplete" />
/// <reference lib="es2015" />

import config from '../config';
import {
    getNearestEnemy, getAnglesTo, angleDiff, isGuiOpen, getSettings, keyIsDown,
    getX, getY, getZ, getYaw, getPitch, setRotation,
} from './Utils';
import { state } from './State';

const FEET_Y = 0.1;

let attackWasDown  = false;
let restorePending = false;
let savedYaw       = 0;
let savedPitch     = 0;
let restoreTicks   = 0;
let wasOnGround    = true;
let flankSide      = 1;

// ── Angle helpers ─────────────────────────────────────────────────────────────

function perpDodgeYaw(target) {
    const p   = Player.getPlayer();
    const dx  = getX(target) - Player.getX();
    const dz  = getZ(target) - Player.getZ();
    const len = Math.sqrt(dx * dx + dz * dz) || 1;

    const perp1Yaw = Math.atan2(-(-dz / len), dx / len) * (180 / Math.PI);
    const perp2Yaw = Math.atan2(-(dz / len), -dx / len) * (180 / Math.PI);

    const d1 = Math.abs(angleDiff(perp1Yaw, getYaw(p)));
    const d2 = Math.abs(angleDiff(perp2Yaw, getYaw(p)));
    return d1 < d2 ? perp1Yaw : perp2Yaw;
}

function flankYaw(target) {
    const dx         = getX(target) - Player.getX();
    const dz         = getZ(target) - Player.getZ();
    const toEnemyYaw = Math.atan2(-dx, dz) * (180 / Math.PI);
    const result     = toEnemyYaw + flankSide * 90;
    flankSide *= -1;
    return result;
}

function applyVelocityBoost(yaw, pitch) {
    const p          = Player.getPlayer();
    const rad        = yaw   * Math.PI / 180;
    const pitchRad   = pitch * Math.PI / 180;
    const horizScale = Math.cos(pitchRad);
    const caps       = p.field_71075_bZ;
    const base       = (caps != null && caps.func_75094_b != null) ? caps.func_75094_b() : 1;
    const speed      = base * config.boostMultiplier;

    Client.scheduleTask(1, function() {
        const curX = p.field_70159_w;
        const curZ = p.field_70179_y;
        p.func_70016_h(
            curX + (-Math.sin(rad) * horizScale * speed),
            p.field_70181_x,
            curZ + ( Math.cos(rad) * horizScale * speed)
        );
    });
}

// ── Main tick ─────────────────────────────────────────────────────────────────

register('tick', () => {
    if (!World.getWorld()) return;
    if (isGuiOpen()) return;

    const p          = Player.getPlayer();
    const attackDown = keyIsDown(getSettings().field_74312_F); // keyBindAttack

    // ── Dash intercept ────────────────────────────────────────────────────────
    if (attackDown && !attackWasDown) {
        state.lastDash = Date.now();
        savedYaw   = getYaw(p);
        savedPitch = getPitch(p);

        const target   = getNearestEnemy();
        let   newYaw   = savedYaw;
        let   newPitch = savedPitch;

        if (target && config.perpDodge && !config.flankOrbit) {
            newYaw = perpDodgeYaw(target);
        } else if (target && config.flankOrbit) {
            newYaw = flankYaw(target);
        }

        if (config.optimalAngle) newPitch = -15;

        if (newYaw !== savedYaw || newPitch !== savedPitch) {
            setRotation(p, newYaw, newPitch);
            restorePending  = true;
            restoreTicks    = 3;
        }

        if (config.velocityBoost) applyVelocityBoost(newYaw, newPitch);
    }

    attackWasDown = attackDown;

    // ── Rotation restore / post-dash re-aim ───────────────────────────────────
    if (restorePending) {
        restoreTicks--;
        if (restoreTicks <= 0) {
            if (config.postDashReaim) {
                // Snap to nearest enemy's feet instead of going back to saved angles
                const target = getNearestEnemy();
                if (target) {
                    const angles = getAnglesTo(getX(target), getY(target) + FEET_Y, getZ(target));
                    setRotation(p, savedYaw + angleDiff(angles.yaw, savedYaw), angles.pitch);
                } else {
                    setRotation(p, savedYaw, savedPitch);
                }
            } else {
                setRotation(p, savedYaw, savedPitch);
            }
            restorePending = false;
        }
    }

    // ── Auto-Bhop ─────────────────────────────────────────────────────────────
    const onGround = p.field_70122_E;
    if (config.autoBhop && onGround && !wasOnGround) {
        p.field_70181_x = 0.42; // motionY
        p.field_70160_al = true; // isAirBorne
    }

    wasOnGround = onGround;
});
