/// <reference types="../../CTAutocomplete" />
/// <reference lib="es2015" />

// Minecraft 1.8.9 runs obfuscated, so raw MC fields/methods must be accessed by
// their SRG names. Everything that touches them goes through the helpers below
// so the rest of the module stays readable.

import config from '../config';

const mc = Client.getMinecraft();

const Vec3       = Java.type('net.minecraft.util.Vec3');
const KeyBinding = Java.type('net.minecraft.client.settings.KeyBinding');

// ── Entity accessors ──────────────────────────────────────────────────────────

export const getX        = (e) => e.field_70165_t;   // posX
export const getY        = (e) => e.field_70163_u;   // posY
export const getZ        = (e) => e.field_70161_v;   // posZ
export const getLastX    = (e) => e.field_70142_S;   // lastTickPosX
export const getLastY    = (e) => e.field_70137_T;   // lastTickPosY
export const getLastZ    = (e) => e.field_70136_U;   // lastTickPosZ
export const getYaw      = (e) => e.field_70177_z;   // rotationYaw
export const getPitch    = (e) => e.field_70125_A;   // rotationPitch
export const getEyeHeight = (e) => e.func_70047_e();  // getEyeHeight()
export const getId       = (e) => e.func_145782_y(); // getEntityId()
export const getName     = (e) => e.func_70005_c_(); // getName()
export const isDead      = (e) => e.field_70128_L;   // isDead
export const isInvisible = (e) => e.func_82150_aj();  // isInvisible()

export function setRotation(e, yaw, pitch) {
    e.field_70177_z = yaw;
    e.field_70125_A = Math.max(-90, Math.min(90, pitch));
}

// ── Minecraft accessors ───────────────────────────────────────────────────────

export const getTheWorld  = () => mc.field_71441_e;   // theWorld
export const getSettings  = () => mc.field_71474_y;   // gameSettings
export const isGuiOpen    = () => mc.field_71462_r != null; // currentScreen

export const keyIsDown  = (kb) => kb.func_151470_d(); // isKeyDown()
export const keyCode    = (kb) => kb.func_151463_i(); // getKeyCode()
export const setKeyState = (code, down) => KeyBinding.func_74510_a(code, down); // setKeyBindState

// Queue a right click the same way a real mouse press would.
export function rightClick() {
    KeyBinding.func_74507_a(keyCode(getSettings().field_74313_G)); // onTick(keyBindUseItem)
}

// ── Enemies ───────────────────────────────────────────────────────────────────

export function getEnemies() {
    const world = getTheWorld();
    if (!world) return [];
    const self = Player.getPlayer();
    const selfName = Player.getName();
    const list = world.field_73010_i; // playerEntities
    const out = [];
    for (let i = 0; i < list.size(); i++) {
        const e = list.get(i);
        if (getName(e) === selfName || isDead(e)) continue;
        if (config.ignoreTeammates && self && self.func_142014_c(e)) continue; // isOnSameTeam
        if (config.ignoreInvisible && isInvisible(e)) continue;
        out.push(e);
    }
    return out;
}

export function getNearestEnemy() {
    const enemies = getEnemies();
    if (!enemies.length) return null;
    return enemies.reduce((best, e) => distanceTo(e) < distanceTo(best) ? e : best);
}

// ── Math ──────────────────────────────────────────────────────────────────────

// Angles from camera eye to world point (x, y, z)
export function getAnglesTo(x, y, z) {
    const px = Player.getX();
    const py = Player.getY() + getEyeHeight(Player.getPlayer());
    const pz = Player.getZ();
    const dx = x - px, dy = y - py, dz = z - pz;
    const horiz = Math.sqrt(dx * dx + dz * dz);
    return {
        yaw:   Math.atan2(-dx, dz) * (180 / Math.PI),
        pitch: -Math.atan2(dy, horiz) * (180 / Math.PI),
    };
}

// Shortest signed difference between two angles, in [-180, 180]
export function angleDiff(a, b) {
    let d = a - b;
    while (d >  180) d -= 360;
    while (d < -180) d += 360;
    return d;
}

export function distanceTo(entity) {
    const dx = getX(entity) - Player.getX();
    const dy = getY(entity) - Player.getY();
    const dz = getZ(entity) - Player.getZ();
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function getRenderPos(entity, partialTicks) {
    return {
        x: getLastX(entity) + (getX(entity) - getLastX(entity)) * partialTicks,
        y: getLastY(entity) + (getY(entity) - getLastY(entity)) * partialTicks,
        z: getLastZ(entity) + (getZ(entity) - getLastZ(entity)) * partialTicks,
    };
}

// Raycast from our eye to (x, y, z). Returns true if the path is clear (no block hit).
export function hasLineOfSight(x, y, z) {
    const eye = new Vec3(Player.getX(), Player.getY() + getEyeHeight(Player.getPlayer()), Player.getZ());
    const dst = new Vec3(x, y, z);
    return getTheWorld().func_72933_a(eye, dst) == null; // rayTraceBlocks
}
