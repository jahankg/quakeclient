/// <reference types="../../CTAutocomplete" />
/// <reference lib="es2015" />

import config from '../config';
import { setBlinkKey } from './Blink';

// KeyBind registers the key under Options → Controls → QuakeClient
const bind = (description, defaultKey) => new KeyBind(description, defaultKey, 'QuakeClient');

const keys = {
    esp:            bind('Toggle ESP',              Keyboard.KEY_G),
    aimbot:         bind('Toggle Aimbot',           Keyboard.KEY_H),
    autoFire:       bind('Toggle Auto-Fire',        Keyboard.KEY_J),
    lead:           bind('Toggle Lead Prediction',  Keyboard.KEY_K),
    silentAim:      bind('Toggle Silent Aim',       Keyboard.KEY_NONE),
    perpDodge:      bind('Toggle Perp Dodge',       Keyboard.KEY_V),
    flankOrbit:     bind('Toggle Flank Orbit',      Keyboard.KEY_B),
    optimalAngle:   bind('Toggle Optimal Angle',    Keyboard.KEY_N),
    bhop:           bind('Toggle Auto-Bhop',        Keyboard.KEY_M),
    velocityBoost:  bind('Toggle Velocity Boost',   Keyboard.KEY_NONE),
    kbCancel:       bind('Toggle Knockback Cancel', Keyboard.KEY_NONE),
    aimLines:       bind('Toggle Aim Lines',        Keyboard.KEY_NONE),
    minimap:        bind('Toggle Minimap',          Keyboard.KEY_NONE),
    blink:          bind('Blink (hold)',            Keyboard.KEY_NONE),
    strafe:         bind('Toggle Strafe Randomizer',Keyboard.KEY_NONE),
    cooldowns:      bind('Toggle Cooldown Bars',    Keyboard.KEY_NONE),
    postDashReaim:  bind('Toggle Post-Dash Re-aim', Keyboard.KEY_NONE),
    hud:            bind('Toggle Status HUD',       Keyboard.KEY_NONE),
};

setBlinkKey(keys.blink);

function tog(prop, label) {
    config[prop] = !config[prop];
    ChatLib.chat('§7[QC] §f' + label + ': ' + (config[prop] ? '§aON' : '§cOFF'));
}

register('tick', () => {
    if (keys.esp.isPressed())           tog('espEnabled',       'ESP');
    if (keys.aimbot.isPressed())        tog('aimbotEnabled',    'Aimbot');
    if (keys.autoFire.isPressed())      tog('autoTrigger',      'Auto-fire');
    if (keys.lead.isPressed())          tog('leadPredict',      'Lead prediction');
    if (keys.silentAim.isPressed())     tog('silentAim',        'Silent aim');
    if (keys.optimalAngle.isPressed())  tog('optimalAngle',     'Optimal angle');
    if (keys.bhop.isPressed())          tog('autoBhop',         'Auto-bhop');
    if (keys.velocityBoost.isPressed()) tog('velocityBoost',    'Velocity boost');
    if (keys.kbCancel.isPressed())      tog('knockbackCancel',  'Knockback cancel');
    if (keys.aimLines.isPressed())      tog('aimLinesEnabled',  'Aim lines');
    if (keys.minimap.isPressed())       tog('minimapEnabled',   'Minimap');
    if (keys.strafe.isPressed())        tog('strafeEnabled',    'Strafe randomizer');
    if (keys.cooldowns.isPressed())     tog('cooldownBarsEnabled','Cooldown bars');
    if (keys.postDashReaim.isPressed()) tog('postDashReaim',    'Post-dash re-aim');
    if (keys.hud.isPressed())           tog('hudEnabled',       'Status HUD');

    // Dash modes mutually exclusive
    if (keys.perpDodge.isPressed()) {
        config.perpDodge = !config.perpDodge;
        if (config.perpDodge) config.flankOrbit = false;
        ChatLib.chat('§7[QC] §fPerp dodge: ' + (config.perpDodge ? '§aON' : '§cOFF'));
    }
    if (keys.flankOrbit.isPressed()) {
        config.flankOrbit = !config.flankOrbit;
        if (config.flankOrbit) config.perpDodge = false;
        ChatLib.chat('§7[QC] §fFlank orbit: ' + (config.flankOrbit ? '§aON' : '§cOFF'));
    }
});
