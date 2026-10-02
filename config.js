/// <reference types="../CTAutocomplete" />
/// <reference lib="es2015" />

import {
    @SwitchProperty,
    @DecimalSliderProperty,
    @SliderProperty,
    @ColorProperty,
    @ButtonProperty,
    Color,
    @Vigilant,
} from 'Vigilance';

@Vigilant('QuakeClient', '§fQuakeClient')
class Config {

    constructor() {
        this.initialize(this);
    }
}

export default new Config();
