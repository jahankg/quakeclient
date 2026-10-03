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

    // ── ESP ───────────────────────────────────────────────────────────────────
    @SwitchProperty({ name: 'Enable ESP', description: 'Draw bounding boxes on enemies through walls.', category: 'ESP', subcategory: 'General' })
    espEnabled = true

    @ColorProperty({ name: 'Far Color', description: 'Box color when enemy is far away.', category: 'ESP', subcategory: 'Colors' })
    espColorFar = Color.RED

    @ColorProperty({ name: 'Near Color', description: 'Box color when enemy is close.', category: 'ESP', subcategory: 'Colors' })
    espColorNear = Color.ORANGE

    @SliderProperty({ name: 'Near Threshold (blocks)', description: 'Distance below which the near color is used.', category: 'ESP', subcategory: 'Colors', min: 3, max: 50 })
    espNearDist = 10

    constructor() {
        this.initialize(this);
        this.setCategoryDescription('ESP',      'See enemies and where they are looking.');
    }
}

export default new Config();
