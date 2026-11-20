# Hardware rules

A Tacto device is drawn as if the next person to open the file were a mechanical engineer. Before the layout, decide what the object is made of; then let the layout follow from the parts. These rules come from how real control surfaces are built (a display module under cover glass, key switches on a pitch, an encoder with a knob, a speaker behind a grille) and they are what makes a device on the page look like something you could build, not an app with keys glued round it.

Read this before `devices.md` when the device has a screen and more than a handful of controls, and always for a web product (`products.md`).

## 1. Start from a part list
Every visible part is a real kind of part with a real size. Write the list first, with millimetres.

| Part | What it really is | Sizes to draw |
|---|---|---|
| Display | a panel module behind cover glass; the lit area stops short of the glass edge | a standard shape (3:2, 4:3, 16:10); a black border of 3 to 5 mm inside the glass (`createListScreen({ frame: true })`) |
| Key | a switch under a cap | pitch 19 mm (a 17 mm cap and its gap); never a finger target under 12 mm |
| Soft key | a slim key under or beside the display, whose job is printed on the glass next to it | one and a half keys wide, half a key deep |
| Wheel or knob | an encoder with a knob pressed on, often with a push switch | a trim or selector knob 16 to 20 mm (a keycap); a wheel the hand rests on 40 to 60 mm; one detent every 15° (24 a turn) |
| Speaker | a driver of 20 to 40 mm behind a field of holes | the grille at least as wide as the driver |
| Lamp | a light pipe of 2 to 3 mm | in the corner of the key it belongs to |
| Sockets, screws, power | on the back or an edge | never drawn on the face |

One cell of the device grid is a whole key, or half a key with `unit: 2` (about 9.5 mm), so every size above is a whole number of cells.

## 2. One module, one margin
Everything sits on the key pitch. The margin from the body's edge to the parts is the same on all four sides, and the gap between two groups is the same gap as between two keys. No part is nudged off the grid to look centred.

## 3. Line up on datums
The display's four edges are the datums. A column of keys beside it starts at its top edge and ends at its bottom edge. A row of keys under it starts at its left edge and ends at its right edge. A soft key is centred under the label it selects. The wheel shares the display's top edge; the last key of the action block shares its bottom edge.

## 4. Zones by job, sized by use
Group controls by what they do, and put the groups in the order the hand uses them: where am I (left), what am I looking at (the display, centre), what do I do to it (right, under the resting hand).

- The thing done most gets the largest control, nearest the resting hand. In a feed that is moving through items: a wheel, not two arrow keys.
- Endless or continuous jobs are rotary. Choices among a few named things are keys.
- The one main act is the one accent part, at the bottom right.
- A job done once a week gets no part of its own. Leave it out and say so.

## 5. Each job exists once
A job has one control. If a key does it, the glass does not also carry a button for it; if the glass shows a choice, a key next to it selects it. Two controls for one job is the most common sign of an app with hardware stuck on.

- **Fixed keys** always do the same thing and carry a printed symbol: the places, the acts on an item, back, the main act.
- **Soft keys** change with the place. They are blank; the bar at the bottom of the glass names each one, directly above it (`createListScreen({ softkeys })`, `screen.setSoftkeys(labels, lit)`). A soft key with nothing to do in this place has no label and is disabled.
- **The wheel** moves the selection; pushing it opens the selected item.

## 6. Count the parts
A desk console has at most about twenty controls, one family of keycap in at most two sizes, and one wheel. If the list is longer, a job is duplicated or a rare one has been given a part.

## 7. Same radii, even reveals
Every key has the same corner radius and the same gap to its neighbours. The body's corner is concentric with the parts nearest it. Two parts never almost line up: they share an edge or they are clearly apart.

## 8. Legends
One size of print. A fixed key carries its symbol on the cap. A part with a hidden second function says so beside it (`Scroll · Push` under a wheel with a push switch). The model name is printed once, small, in a corner.

## 9. Everything has its own footprint
Seen from above, the display module, the encoder's body, the speaker driver and the key switches do not overlap. A wheel drawn on top of the glass, or a grille under a key, cannot be built.

## 10. State lives on the hardware
What is latched or waiting shows on the part itself: the current place's key stays down, a lamp is lit in the corner of a place with something unread. The glass does not have to be read to know where you are.

## The screen of a device with keys
The glass is not a web page. Design it for the panel it is on.

- Three bands, the same in every place: a status line (where you are at the left, a position such as `3 / 10` at the right), the content, and the soft-key bar.
- One selection is always visible (an accent bar on the row). The wheel moves it; a gauge at the right edge shows how far through the list it is (`gauge: true`).
- No buttons, tabs or tools on the glass that repeat a key. The glass shows content and state, and names the soft keys.
- Near-white print on black, and the accent only for the selection and what is switched on.
- Text is typed on a line that opens on the glass, from the keyboard of the computer the device is paired with. A device with no keyboard of its own says so; it does not grow a QWERTY block unless typing is its main job.
- Left edges line up: the status line's title and the rows' pictures share one margin; the soft-key labels are centred over their keys.

## The check
Before the critique pass in `design.md`, answer each of these for the device as drawn.

| Question | Passes when |
|---|---|
| What is it made of? | there is a part list with millimetres, and every part on the face is on it |
| Could the parts fit? | no two footprints overlap; nothing is on the face that belongs on the back |
| Is there one module? | every part is a whole number of cells; the four margins match; group gaps equal key gaps |
| Do edges line up? | key columns and rows start and end on the display's edges; each soft key sits under its label |
| Is each job there once? | no job has both a key and a button on the glass |
| Is the most used job the easiest? | the largest control near the right hand does it |
| How many controls? | about twenty or fewer; one keycap family; one wheel; one accent part |
| Can you tell the state with the screen off? | the current place and anything unread show on the keys |

## A part list, written out
A social feed as a desk console (`products.md`), 26 × 13 cells on a half-key grid (`unit: 2`), a face of about 256 × 130 mm. This is the list to write before any layout; the library ships no built example of it.

| Part | Count | Cells | Size | Job |
|---|---|---|---|---|
| Display under cover glass | 1 | 18 × 12 | 171 × 114 mm glass, an 8-inch class 3:2 panel | status line, the list, the soft-key bar |
| Place keys, latching, lamp in the corner | 6 | 2 × 2 each | 19 mm pitch | Home, Search, Alerts, Messages, Saved, Profile; the column runs from the display's top edge to its bottom edge |
| Soft keys, blank | 6 | 3 × 1 each | 28.5 × 9.5 mm pitch | the views of the current place, named on the glass above each key |
| Scroll wheel with push | 1 | 6 × 6 | 45 mm knob, a detent every 15° | turn: move the selection one item a detent; push: open it |
| Act keys | 5 | 2 × 2 each | 19 mm pitch | Reply, Repost, Like, Save, Back |
| Main key, accent | 1 | 2 × 2 | 19 mm pitch | Post, at the bottom right |
| Speaker | 1 | 6 × 2 | 21 × 5 holes | the device's sounds |
| Model name | 1 | 6 × 1 | print | Feed F-1 |

Nineteen controls. The glass carries no buttons (touching a row selects it, as the wheel does), and no key repeats another.
