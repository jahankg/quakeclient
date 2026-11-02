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

    // ── Targeting ─────────────────────────────────────────────────────────────
    @SwitchProperty({ name: 'Ignore Teammates', description: 'Skip players on your team in team modes.', category: 'General', subcategory: 'Targeting' })
    ignoreTeammates = true

    @SwitchProperty({ name: 'Ignore Invisible', description: 'Skip invisible players (spectators, potion effects).', category: 'General', subcategory: 'Targeting' })
    ignoreInvisible = true

    // ── ESP ───────────────────────────────────────────────────────────────────
    @SwitchProperty({ name: 'Enable ESP', description: 'Draw bounding boxes on enemies through walls.', category: 'ESP', subcategory: 'General' })
    espEnabled = true

    @ColorProperty({ name: 'Far Color', description: 'Box color when enemy is far away.', category: 'ESP', subcategory: 'Colors' })
    espColorFar = Color.RED

    @ColorProperty({ name: 'Near Color', description: 'Box color when enemy is close.', category: 'ESP', subcategory: 'Colors' })
    espColorNear = Color.ORANGE

    @SliderProperty({ name: 'Near Threshold (blocks)', description: 'Distance below which the near color is used.', category: 'ESP', subcategory: 'Colors', min: 3, max: 50 })
    espNearDist = 10

    // ── Aim Lines ─────────────────────────────────────────────────────────────
    @SwitchProperty({ name: 'Enable Aim Lines', description: 'Draw a 3D line showing each enemy\'s look direction. Red = aimed at you.', category: 'ESP', subcategory: 'Aim Lines' })
    aimLinesEnabled = true

    // ── Aimbot ────────────────────────────────────────────────────────────────
    @SwitchProperty({ name: 'Enable Aimbot', description: 'Smoothly track the nearest enemy in view.', category: 'Aimbot', subcategory: 'General' })
    aimbotEnabled = true

    @SwitchProperty({ name: 'Silent Aim', description: 'Inject aim angles into outgoing packets. Client view stays on real crosshair.', category: 'Aimbot', subcategory: 'General' })
    silentAim = false

    @SwitchProperty({ name: 'Auto-Fire', description: 'Automatically right-click when on target.', category: 'Aimbot', subcategory: 'General' })
    autoTrigger = true

    @SwitchProperty({ name: 'Require Railgun', description: 'Only aim while holding a railgun.', category: 'Aimbot', subcategory: 'General' })
    requireRailgun = true

    @SwitchProperty({ name: 'Lead Prediction', description: 'Aim at predicted future position using averaged velocity.', category: 'Aimbot', subcategory: 'General' })
    leadPredict = true

    @DecimalSliderProperty({ name: 'Smoothing', description: 'Fraction of remaining angle closed per tick below snap threshold.', category: 'Aimbot', subcategory: 'Settings', min: 0.01, max: 1.0 })
    aimbotSmooth = 0.18

    @SliderProperty({ name: 'Lock FOV (°)', description: 'Only lock onto enemies within this many degrees.', category: 'Aimbot', subcategory: 'Settings', min: 5, max: 180 })
    lockFov = 120

    @SliderProperty({ name: 'Trigger FOV (°)', description: 'Auto-fire when this close to target.', category: 'Aimbot', subcategory: 'Settings', min: 1, max: 30 })
    triggerFov = 8

    @SliderProperty({ name: 'Snap Threshold (°)', description: 'Angle gap above which aimbot snaps instantly. Keep low against headsnapping players.', category: 'Aimbot', subcategory: 'Settings', min: 1, max: 90 })
    snapThreshold = 15

    @DecimalSliderProperty({ name: 'Projectile Speed (blocks/tick)', description: 'Tune after testing. Controls lead prediction accuracy.', category: 'Aimbot', subcategory: 'Settings', min: 0.5, max: 15.0 })
    projSpeed = 3.0

    // ── Dash ─────────────────────────────────────────────────────────────────
    @SwitchProperty({ name: 'Perpendicular Dodge', description: 'On dash, redirect 90° across enemy\'s aim line.', category: 'Dash', subcategory: 'Mode' })
    perpDodge = true

    @SwitchProperty({ name: 'Flank Orbit', description: 'On dash, redirect to enemy\'s shoulder. Alternates sides.', category: 'Dash', subcategory: 'Mode' })
    flankOrbit = false

    @SwitchProperty({ name: 'Optimal Launch Angle', description: 'Snap pitch to -15° on dash for maximum range.', category: 'Dash', subcategory: 'Mode' })
    optimalAngle = false

    @SwitchProperty({ name: 'Post-Dash Re-aim', description: 'After dash restore, snap aim to nearest enemy\'s feet instead of returning to saved angle.', category: 'Dash', subcategory: 'General' })
    postDashReaim = false

    @SwitchProperty({ name: 'Auto-Bhop', description: 'Auto-jump on landing to preserve post-dash momentum.', category: 'Dash', subcategory: 'General' })
    autoBhop = true

    @SwitchProperty({ name: 'Velocity Boost', description: 'Inject extra horizontal velocity on dash.', category: 'Dash', subcategory: 'Boost' })
    velocityBoost = false

    @DecimalSliderProperty({ name: 'Boost Multiplier', description: 'How much further the dash sends you.', category: 'Dash', subcategory: 'Boost', min: 1.1, max: 5.0 })
    boostMultiplier = 2.0

    // ── Blink ─────────────────────────────────────────────────────────────────
    @SwitchProperty({ name: 'Enable Blink', description: 'Hold the blink key to buffer position packets, release to teleport. Bind the key in Options → Controls.', category: 'Advanced', subcategory: 'Blink' })
    blinkEnabled = false

    @SliderProperty({ name: 'Max Blink Ticks', description: 'How many ticks to buffer before auto-releasing. Higher = longer teleport but more detectable.', category: 'Advanced', subcategory: 'Blink', min: 2, max: 15 })
    blinkMaxTicks = 8

    // ── Strafe Randomizer ─────────────────────────────────────────────────────
    @SwitchProperty({ name: 'Enable Strafe Randomizer', description: 'Randomly switches left/right strafe to make movement unpredictable.', category: 'Advanced', subcategory: 'Strafe' })
    strafeEnabled = false

    @SliderProperty({ name: 'Strafe Interval (ticks)', description: 'How often the strafe direction randomizes.', category: 'Advanced', subcategory: 'Strafe', min: 2, max: 30 })
    strafeInterval = 8

    // ── Knockback Cancel ──────────────────────────────────────────────────────
    @SwitchProperty({ name: 'Knockback Cancel', description: 'Cancel incoming velocity packets so railgun hits don\'t fling you.', category: 'Advanced', subcategory: 'General' })
    knockbackCancel = false

    // ── Minimap ───────────────────────────────────────────────────────────────
    @SwitchProperty({ name: 'Enable Minimap', description: 'Show a player-facing radar with enemy positions and aim directions.', category: 'Minimap', subcategory: 'General' })
    minimapEnabled = true

    @SliderProperty({ name: 'Map Size (px)', description: 'Width and height of the minimap in pixels.', category: 'Minimap', subcategory: 'General', min: 60, max: 200 })
    minimapSize = 120

    @SliderProperty({ name: 'Map Range (blocks)', description: 'World radius shown on the minimap.', category: 'Minimap', subcategory: 'General', min: 20, max: 150 })
    minimapRange = 60

    @SwitchProperty({ name: 'Show Scoreboard', description: 'Show kill counts below the minimap.', category: 'Minimap', subcategory: 'General' })
    minimapScoreboard = true

    @ButtonProperty({ name: 'Move Minimap', description: 'Click to drag the minimap to a new position.', category: 'Minimap', subcategory: 'General', placeholder: 'Move' })
    openMinimapGui() {
        // Required lazily: Minimap imports this config
        require('./features/Minimap').openEdit();
    }

    // ── Cooldown Bars ─────────────────────────────────────────────────────────
    @SwitchProperty({ name: 'Enable Cooldown Bars', description: 'Show railgun and dash cooldown bars near the crosshair.', category: 'HUD', subcategory: 'General' })
    cooldownBarsEnabled = true

    // ── Status HUD ────────────────────────────────────────────────────────────
    @SwitchProperty({ name: 'Enable Status HUD', description: 'Show which modules are on in the top-left corner.', category: 'HUD', subcategory: 'General' })
    hudEnabled = true

    constructor() {
        this.initialize(this);
        this.setCategoryDescription('General',  'Which players count as targets.');
        this.setCategoryDescription('ESP',      'See enemies and where they are looking.');
        this.setCategoryDescription('Aimbot',   'Target tracking, lead prediction and auto-fire.');
        this.setCategoryDescription('Dash',     'Dash redirection and movement helpers.');
        this.setCategoryDescription('Advanced', 'Packet-level features. Use with care.');
        this.setCategoryDescription('Minimap',  'Radar and kill scoreboard.');
        this.setCategoryDescription('HUD',      'On-screen overlays.');
    }
}

export default new Config();
