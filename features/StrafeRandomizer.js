/// <reference types="../../CTAutocomplete" />
/// <reference lib="es2015" />

import config from '../config';
import { getSettings, keyCode, setKeyState, isGuiOpen } from './Utils';

// Every config.strafeInterval ticks, randomly switch between left-strafe,
// right-strafe, and neutral. Makes movement unpredictable against headsnapping
// players who learn your rhythm.
//
// Only modifies A/D keys. Does not touch W/S so your intentional movement is
// preserved. Deactivates cleanly when toggled off.

let timer        = 0;
let currentSide  = 0; // -1 = left, 0 = neutral, 1 = right
let wasEnabled   = false;

function setStrafe(side) {
    const leftCode  = keyCode(getSettings().field_74370_x); // keyBindLeft
    const rightCode = keyCode(getSettings().field_74366_z); // keyBindRight
    setKeyState(leftCode,  side === -1);
    setKeyState(rightCode, side ===  1);
    currentSide = side;
}

function clearStrafe() {
    setStrafe(0);
}

register('tick', () => {
    if (!config.strafeEnabled) {
        if (wasEnabled) clearStrafe();
        wasEnabled = false;
        return;
    }
    if (!World.getWorld() || isGuiOpen()) {
        clearStrafe();
        wasEnabled = false;
        return;
    }

    wasEnabled = true;
    timer++;

    if (timer >= config.strafeInterval) {
        timer = 0;
        // Pick a different direction than the current one
        const choices = [-1, 0, 1].filter(function(c) { return c !== currentSide; });
        setStrafe(choices[Math.floor(Math.random() * choices.length)]);
    }
});

register('worldLoad', () => clearStrafe());
