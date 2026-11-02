/// <reference types="../../CTAutocomplete" />
/// <reference lib="es2015" />

import config from '../config';

function on(v) { return v ? '§aON' : '§cOFF'; }

function dashLabel() {
    if (config.flankOrbit)   return '§dFlank';
    if (config.perpDodge)    return '§bPerp';
    if (config.optimalAngle) return '§eOpt°';
    return '§7—';
}

register('renderOverlay', () => {
    if (!config.hudEnabled) return;

    const lines = [
        '§7[QC] §fAimbot:' + on(config.aimbotEnabled) +
        '  §fSilent:'      + on(config.silentAim) +
        '  §fESP:'         + on(config.espEnabled) +
        '  §fAutoFire:'    + on(config.autoTrigger) +
        '  §fLead:'        + on(config.leadPredict),

        '§7[QC] §fDash:'   + dashLabel() +
        '  §fOpt°:'        + on(config.optimalAngle) +
        '  §fBoost:'       + on(config.velocityBoost) +
        '  §fBhop:'        + on(config.autoBhop) +
        '  §fKBCancel:'    + on(config.knockbackCancel),
    ];
    lines.forEach(function(line, i) { Renderer.drawString(line, 4, 4 + i * 10); });
});
