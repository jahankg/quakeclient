/// <reference types="../../CTAutocomplete" />
/// <reference lib="es2015" />

import config from '../config';

// Safe blink: while key held, cancel outgoing position packets and send a
// heartbeat-only C03 so the server keeps our last position but doesn't time
// us out. On key release the next real position packet goes through and we
// appear to teleport. Hard cap at config.blinkMaxTicks to stay under any
// sane movement-distance anticheat threshold.

const C03PacketPlayer        = Java.type('net.minecraft.network.play.client.C03PacketPlayer');
const S08PacketPlayerPosLook = Java.type('net.minecraft.network.play.server.S08PacketPlayerPosLook');

let blinking       = false;
let buffered       = 0;    // ticks captured so far
let blinkKeyWasDown = false;

// Key is created in Keybinds.js and handed over here
let blinkKey = null;
export function setBlinkKey(key) { blinkKey = key; }

function startBlink() {
    if (blinking) return;
    blinking  = true;
    buffered  = 0;
    captureTrigger.register();
}

function stopBlink() {
    if (!blinking) return;
    blinking = false;
    captureTrigger.unregister();
    // Next position packet the client sends goes through normally → teleport
}

// Cancel real position, send heartbeat with only onGround flag.
// Server keeps our last-known position, connection stays alive.
const captureTrigger = register('packetSent', (packet, event) => {
    if (!blinking) return;

    cancel(event);
    buffered++;

    // Heartbeat: no position/rotation data, just onGround
    try {
        Client.sendPacket(new C03PacketPlayer(packet.func_149465_i()));
    } catch (e) { /* ignore if packet type has no onGround accessor */ }

    if (buffered >= config.blinkMaxTicks) stopBlink();
}).setFilteredClass(C03PacketPlayer).unregister();

// Server teleport received → abort blink to avoid desync
register('packetReceived', () => {
    if (blinking) stopBlink();
}).setFilteredClass(S08PacketPlayerPosLook);

register('worldLoad', () => {
    blinking = false;
    buffered = 0;
    captureTrigger.unregister();
});

// Tick: poll key state (hold to blink, release to teleport)
register('tick', () => {
    if (!config.blinkEnabled || !World.getWorld()) return;
    if (blinkKey == null) return;

    const isDown = blinkKey.isKeyDown();
    if (isDown && !blinkKeyWasDown) startBlink();
    if (!isDown && blinkKeyWasDown && blinking) stopBlink();
    blinkKeyWasDown = isDown;
});
