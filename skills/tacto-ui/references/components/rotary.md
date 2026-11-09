# Rotary (shared knob behaviour)

`src/components/knob/rotary.ts`. The turning behaviour behind the Dial and the Synth knob, exported as `createRotary` for custom knobs and `attachRotary` for building your own markup around it.

## Behaviour
- Drag round the centre: the pointer's angle is tracked and unwrapped across ±180°, so the knob follows the hand however far it turns, clamped to the end stops.
- Stepped knobs (`steps` > 1) snap live while dragging, each detent easing in over 0.1s (`[data-turning][data-stepped]`).
- A press outside `jumpRadius` (in the 140px knob box, default 55) is a press on the scale: the knob glides to that mark, eased in-out, 220–740ms by distance. Releasing mid-glide lets it finish.
- Keys: arrows step (one detent, or `keyStep` value units, ×3 with Shift; 2% / 10% when continuous), Home/End go to the stops. Keys glide too.

## Lighting while turning
Only the marks of a knob turn (blade, line, flutes). Everything that is light or shadow stays still:
- Shadows sit on non-rotating layers, or a still wrapper with `filter: drop-shadow(...)` round the turning part, so the cast always falls lower-right.
- A turning part's own lit edge is counter-rotated. Every frame the rotary writes `--a` (the angle), `--lx` and `--ly` (the light's direction in the part's frame: `cos a + sin a`, `cos a − sin a`). Use them as `inset calc(var(--lx) * 1px) calc(var(--ly) * 1px) 0 <highlight>` and gradients as `linear-gradient(calc(var(--tacto-light-angle) - var(--a)), …)`.
- Glides are driven frame by frame in JS (`[data-gliding]` turns the CSS transition off) so `--lx`/`--ly` stay in step with the angle.

## createRotary
```ts
import { createRotary } from 'tacto-ui';

const knob = createRotary({
  min: 0, max: 1, startAngle: -135, endAngle: 135, steps: 0,
  scale: (ctx) => [0, 0.5, 1].map((v) => ({ el: ctx.line(ctx.angleFor(v), 55, 61), value: v })),
  build: (rotor) => rotor.append(myPointer),
});
```

| Option | Type | Default | |
|---|---|---|---|
| `value` | `number` | `min` | |
| `min`, `max` | `number` | `0`, `1` | value range |
| `startAngle`, `endAngle` | `number` (deg, 0 = up, clockwise) | `-135`, `135` | the stops; a span of 360 is a full circle |
| `steps` | `number` | `0` | detents including both ends; 0 = continuous |
| `keyStep` | `number` | — | arrow step in value units (continuous knobs) |
| `jumpRadius` | `number` | `55` | press farther than this from the centre to jump |
| `lighting` | `'up-to-value' \| 'selected-only'` | `'up-to-value'` | how marks light |
| `decimals` | `number` | — | round the value |
| `scale` | `(ctx) => RotaryMark[]` | — | draw the scale into `ctx.svg` with `ctx.line`, `ctx.figure`, `ctx.point`, `ctx.angleFor` |
| `format` | `(value) => string` | `String` | `aria-valuetext` |
| `build` | `(rotor, root) => void` | — | put turning parts in `rotor` |
| `label`, `disabled`, `className`, `onChange` | | | as every control |

Marks get `data-state="off" | "on" | "selected"`; style them under `.tacto-knob__scale`.

## Events
`onChange(value, { source: 'pointer' | 'keyboard' | 'api', committed })`, and a bubbling `tacto-change` event. During a drag `committed` is false; the release, a key, and an API `set` are committed.

Sound: the volume knob's feel. `grain` at 31 points across the travel (or at each step when `steps > 1`), pitched by value, and `stop` at the ends. Keys tick on every press and keep knocking `stop` when pushed past the end. A click that makes it glide ticks along the glide and lands with a slightly firmer tick. Pass `sound` in the config, or `sound: false` to mute it; see `../sound.md`.
