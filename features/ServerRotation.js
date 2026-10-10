/// <reference types="../../CTAutocomplete" />
/// <reference lib="es2015" />

// Silent aim via packet injection.
// Intercepts outgoing C05/C06 look packets and replaces yaw/pitch with target
// angles. The client view never moves — only the server sees us on target.

const C03PacketPlayer        = Java.type('net.minecraft.network.play.client.C03PacketPlayer');
const C04PacketPlayerPosition = Java.type('net.minecraft.network.play.client.C03PacketPlayer$C04PacketPlayerPosition');
const C05PacketPlayerLook    = Java.type('net.minecraft.network.play.client.C03PacketPlayer$C05PacketPlayerLook');
const C06PacketPlayerPosLook = Java.type('net.minecraft.network.play.client.C03PacketPlayer$C06PacketPlayerPosLook');
const S08PacketPlayerPosLook = Java.type('net.minecraft.network.play.server.S08PacketPlayerPosLook');

let targetYaw   = null;
let targetPitch = null;
let active      = false;
let inProgress  = false;
let fakeSent    = false;

// ── Packet interception ───────────────────────────────────────────────────────

const packetSentTrigger = register('packetSent', (packet, event) => {
    if (!active || inProgress) return;
    if (targetYaw == null || targetPitch == null) return;

    const pYaw   = packet.func_149462_g ? packet.func_149462_g() : null;
    const pPitch = packet.func_149470_h ? packet.func_149470_h() : null;
    if (pYaw == null) return; // position-only packet, nothing to inject
    if (pYaw === targetYaw && pPitch === targetPitch) return;

    cancel(event);
    inProgress = true;

    const onGround = packet.func_149465_i();
    const name     = packet.getClass().getSimpleName();

    if (!fakeSent) {
        if (name === 'C03PacketPlayer' || name === 'C05PacketPlayerLook') {
            Client.sendPacket(new C05PacketPlayerLook(targetYaw, targetPitch, onGround));
        } else {
            Client.sendPacket(new C06PacketPlayerPosLook(
                packet.func_149464_c(), packet.func_149467_d(), packet.func_149472_e(),
                targetYaw, targetPitch, onGround
            ));
        }
        fakeSent = true;
    } else {
        if (name === 'C04PacketPlayerPosition' || name === 'C06PacketPlayerPosLook') {
            Client.sendPacket(new C04PacketPlayerPosition(
                packet.func_149464_c(), packet.func_149467_d(), packet.func_149472_e(),
                onGround
            ));
        } else {
            Client.sendPacket(new C03PacketPlayer(onGround));
        }
    }

    inProgress = false;
}).setFilteredClass(C03PacketPlayer).unregister();

// Reset if server teleports us — prevents rotation desync
register('packetReceived', () => {
    if (!active) return;
    reset();
}).setFilteredClass(S08PacketPlayerPosLook);

register('worldLoad', () => reset());

// ── Public API ────────────────────────────────────────────────────────────────

export function setRotation(yaw, pitch) {
    if (isNaN(yaw) || isNaN(pitch)) return;
    pitch = Math.max(-90, Math.min(90, pitch));
    targetYaw   = Player.getRawYaw() + (yaw - Player.getYaw());
    targetPitch = pitch;
    fakeSent    = false;

    if (!active) {
        active = true;
        packetSentTrigger.register();
    }
}

export function reset() {
    targetYaw   = null;
    targetPitch = null;
    active      = false;
    inProgress  = false; // clear stuck state
    fakeSent    = false;
    packetSentTrigger.unregister();
}
