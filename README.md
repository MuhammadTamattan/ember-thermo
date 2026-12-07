# G1675: Ember Thermopile

A single-screen 2D HTML5 Canvas adventure game set inside blacksmith bellows rooms. Harvest heat gradients across cinder-hearth thermopile mechanisms to power auxiliary doors from cooling embers while every third activation reverses adjacent conveyor directions—and avoid dying charcoal drafts.

## Core Mechanics

- **Cinder-Hearth Thermopile**: Paired hot anode and cold cathode nodes generate capacitor charge proportional to their live temperature gradient (`ΔT`).
- **Cooling Embers & Bellows**: Cinder hearths cool over time; pump the bellows (`E` / `Space` / Click) to stoke embers and restore Core Warmth.
- **3rd-Activation Conveyor Reversal**: Every 3rd thermopile activation (`FLIP CYCLE: 0/3 -> 1/3 -> 2/3 -> REVERSE!`) reverses the direction of all conveyors adjacent to the activated node.
- **Dying Charcoal Drafts**:
  - **Room I (Level 1)**: Two-node thermopile training layout with **no active dying charcoal drafts**.
  - **Room II (Level 2)**: Multi-node (4-node) thermopile stage with patrolling charcoal draft eddies and telegraphed wall draft gusts that chill embers and drain Core Warmth on collision.
- **Auxiliary Doors & Win/Lose States**: Power all auxiliary doors to 100% and step into the unlocked Exit Door to clear each room. You lose if Core Warmth hits `0%` or all embers cool to `0°C` before the doors can be powered.

## Controls

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Move | `WASD` / `Arrow Keys` | Left-Click floor to walk |
| Harvest / Stoke / Surge Door | `E` / `Space` | Left-Click node, bellows, or door |
| Forge Dash | `Shift` / `Q` | Right-Click |
| Instant Restart | `R` | Click `Restart [R]` |
| Level Select | `1` / `2` | Click `Level 1` / `Level 2` |
| Mute Audio | `M` | Click `Sound` button |

## Running Locally

```bash
npm start
```

Then open `http://127.0.0.1:4173` in a modern browser.

## Running Tests

```bash
npm test
```
