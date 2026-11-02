/// <reference types="../CTAutocomplete" />
/// <reference lib="es2015" />

import config from './config';
import './features/Keybinds';
import './features/Aimbot';
import './features/ESP';
import './features/AimLines';
import './features/DashManipulator';
import './features/KnockbackCancel';
import './features/Blink';
import './features/StrafeRandomizer';
import './features/Cooldowns';
import './features/Minimap';
import './features/HUD';

register('command', function(sub) {
    if (sub === 'map') {
        const { openEdit } = require('./features/Minimap');
        openEdit();
    } else if (sub === 'reset') {
        require('./features/Minimap').resetPos();
        ChatLib.chat('§7[QC] §fMinimap position reset.');
    } else {
        config.openGUI();
    }
}).setName('qc');

ChatLib.chat('§7[QC] §aQuakeClient loaded. §f/qc §7config · §f/qc map §7move minimap · §f/qc reset §7reset it · rebind keys in Options → Controls → QuakeClient');
