/// <reference types="../CTAutocomplete" />
/// <reference lib="es2015" />

import config from './config';
import './features/Aimbot';
import './features/ESP';
import './features/AimLines';
import './features/DashManipulator';
import './features/KnockbackCancel';
import './features/Blink';
import './features/StrafeRandomizer';
import './features/Cooldowns';
import './features/Minimap';

register('command', () => config.openGUI()).setName('qc');

ChatLib.chat('§7[QC] §aQuakeClient loaded. §f/qc §7to configure');
