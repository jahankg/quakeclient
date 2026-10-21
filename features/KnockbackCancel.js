/// <reference types="../../CTAutocomplete" />
/// <reference lib="es2015" />

import config from '../config';

// Intercepts S12PacketEntityVelocity packets addressed to us and zeroes the
// velocity fields via reflection. Railgun hits land but don't fling you.

const S12PacketEntityVelocity = Java.type('net.minecraft.network.play.server.S12PacketEntityVelocity');

const fMotionX = S12PacketEntityVelocity.class.getDeclaredField('field_149415_b');
const fMotionY = S12PacketEntityVelocity.class.getDeclaredField('field_149416_c');
const fMotionZ = S12PacketEntityVelocity.class.getDeclaredField('field_149414_d');
fMotionX.setAccessible(true);
fMotionY.setAccessible(true);
fMotionZ.setAccessible(true);

register('packetReceived', (packet) => {
    if (!config.knockbackCancel) return;
    const player = Player.getPlayer();
    if (player == null) return;
    if (packet.func_149412_c() !== player.func_145782_y()) return;

    fMotionX.setInt(packet, 0);
    fMotionY.setInt(packet, 0);
    fMotionZ.setInt(packet, 0);
}).setFilteredClass(S12PacketEntityVelocity);
