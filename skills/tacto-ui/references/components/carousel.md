# Carousel (`createCarousel`)

`createCarousel(options): CarouselControl` — value `number`, the slide from 0.

Slides on black glass, stepped by two round keys and indicator dots, or by a swipe or the arrow keys.

```ts
import { createCarousel } from 'tacto-ui';

createCarousel({ slides: [first, second, 'Or a line of text'] });
```

| Option | Type | Default | |
|---|---|---|---|
| `slides` | `ReadonlyArray<HTMLElement \| string>` | required |  |
| `value` | `number` | `0` |  |
| `loop` | `boolean` | `false` | wraps round at either end |

Slides off screen are `inert`. Sound: `slide-detent` on a swipe or arrow.
