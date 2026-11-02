<div align="center">

# QuakeClient

**A feature-packed [ChatTriggers](https://www.chattriggers.com/) module for Hypixel Quakecraft.**

![Minecraft](https://img.shields.io/badge/Minecraft-1.8.9-62B47A?style=flat-square)
![ChatTriggers](https://img.shields.io/badge/ChatTriggers-2.x-7B61FF?style=flat-square)
![Version](https://img.shields.io/badge/version-1.0.0-informational?style=flat-square)

</div>

---

## Features

| Category | Feature | Description |
|---|---|---|
| **Visuals** | ESP | Boxes and name/distance tags on enemies through walls, with near/far colors. |
| | Aim Lines | 3D line from each enemy showing where they're looking — turns red when they're aimed at you. |
| | Minimap | Player-facing radar with enemy positions, look directions and a kill scoreboard. Draggable. |
| | Cooldown Bars | Railgun and dash cooldown bars just under the crosshair. |
| | Status HUD | Compact two-line overlay showing which modules are on. |
| **Aim** | Aimbot | Smooth tracking of the nearest visible enemy with configurable FOV lock, smoothing and snap threshold. |
| | Lead Prediction | Aims at the predicted position using velocity averaged over the last few ticks. |
| | Auto-Fire | Fires automatically once the crosshair is within the trigger FOV. |
| | Silent Aim | Sends target angles to the server while your view stays where you left it. |
| **Movement** | Dash Modes | Perpendicular dodge across the enemy's aim line, or flank orbit to alternating shoulders. |
| | Optimal Launch Angle | Snaps pitch to −15° on dash for maximum distance. |
| | Post-Dash Re-aim | Snaps back onto the nearest enemy after a dash instead of your saved angle. |
| | Auto-Bhop / Velocity Boost | Keep momentum after landing, or extend the dash. |
| | Strafe Randomizer | Randomly alternates A/D strafing on an interval to break your rhythm. |
| **Targeting** | Team & Invisible Filters | Skip teammates in team modes and invisible players. |
| | Require Railgun | Aimbot only engages while you're holding a railgun. |
| **Advanced** | Blink | Hold to buffer movement, release to reappear. Capped tick count. |
| | Knockback Cancel | Ignores incoming velocity so hits don't fling you. |

## Requirements

- Minecraft **1.8.9** with Forge
- [ChatTriggers](https://www.chattriggers.com/) 2.x
- Modules: [`Vigilance`](https://www.chattriggers.com/modules/v/Vigilance) and [`RenderLib`](https://www.chattriggers.com/modules/v/RenderLib)

Both modules are listed under `requires` in `metadata.json`. They aren't bundled here, so install them once as shown below.

## Installation

1. Install the dependencies in-game:
   ```
   /ct import Vigilance
   /ct import RenderLib
   ```
2. Clone or download this repository into your ChatTriggers modules folder, named `QuakeClient`:
   ```bash
   cd .minecraft/config/ChatTriggers/modules
   git clone https://github.com/jahankg/quakeclient.git QuakeClient
   ```
   The folder should sit next to `Vigilance` and `RenderLib`:
   ```
   modules/
   ├── QuakeClient/
   ├── RenderLib/
   └── Vigilance/
   ```
3. Run `/ct load` (or restart the game). You should see `QuakeClient loaded.` in chat.

## Usage

| Command | Action |
|---|---|
| `/qc` | Open the settings GUI |
| `/qc map` | Drag the minimap to a new position (saved to `data.json`) |
| `/qc reset` | Put the minimap back in its default spot |

Every option lives in the settings GUI, grouped into **General**, **ESP**, **Aimbot**, **Dash**, **Advanced**, **Minimap** and **HUD**.

### Keybinds

All keys can be rebound under **Options → Controls → QuakeClient**. Defaults:

| Key | Toggle |
|---|---|
| `G` | ESP |
| `H` | Aimbot |
| `J` | Auto-Fire |
| `K` | Lead Prediction |
| `V` | Perpendicular Dodge |
| `B` | Flank Orbit |
| `N` | Optimal Launch Angle |
| `M` | Auto-Bhop |

Silent Aim, Velocity Boost, Knockback Cancel, Aim Lines, Minimap, Blink (hold), Strafe Randomizer, Cooldown Bars, Post-Dash Re-aim and Status HUD are unbound by default.

## Project Structure

```
QuakeClient/
├── index.js               # Entry point, /qc command
├── config.js              # Vigilance settings GUI
├── metadata.json
└── features/
    ├── Utils.js           # Obfuscated-name accessors, enemy lookup, angle math
    ├── State.js           # Shared timestamps (last shot / dash)
    ├── ESP.js
    ├── AimLines.js
    ├── Aimbot.js
    ├── ServerRotation.js  # Packet-level rotation for silent aim
    ├── DashManipulator.js
    ├── Cooldowns.js
    ├── KnockbackCancel.js
    ├── Blink.js
    ├── StrafeRandomizer.js
    ├── Minimap.js
    ├── Keybinds.js
    └── HUD.js
```

## Tuning Tips

- **Projectile Speed** controls lead prediction accuracy — tweak it in a private lobby until shots on strafing targets land consistently.
- Keep **Snap Threshold** low if you play against people who flick a lot; higher values feel snappier but look less natural.
- **Smoothing** around `0.15–0.25` is a good starting range.

## Disclaimer

This project is for educational purposes. Using modifications like this on public servers may break their rules and get your account banned. Use at your own risk.
