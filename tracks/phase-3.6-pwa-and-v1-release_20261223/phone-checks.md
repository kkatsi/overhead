# Phone checks (AC-10)

On the live site, `https://kkatsi.github.io/overhead/`, with the camera at 1440 × 1080.

## Guided check on `debug.html`

| | iPhone, 2026-12-23 | Android phone | Limit |
|---|---|---|---|
| Heading, tilted up | −1.1° | | 10° |
| Heading, tilted down | +0.1° | | 10° |
| Heading, top to the left | +0.5° | | 10° |
| Heading, top to the right | +1.3° | | 10° |
| Upright, top to the left | −4.2° | | 10° |
| Upright, top to the right | −3.6° | | 10° |
| Field of view, left to right mark | +2.8° | | 14° |
| Result | All passed | All passed on the second run (values not sent) | |

### Android phone, first run, 2026-12-23: failed

Kostas reported: heading, top to the right, +149.8°. He named no other failure and sent no screenshot. Cause not known yet.

- The same check passed on this phone earlier the same day, in 3.2, with −2.0° for this row. The code that turns sensor values into a heading has not changed since.
- That code gives the same heading for both ways in which a phone can report this position (checked with calculated values).
- If "Up, top to the right" passed, the phone was level and only its compass direction was off. Then either the phone reported a wrong direction, or it was aimed elsewhere at that step.

Second run, the same day, after Kostas was asked to keep to one door frame, stay away from metal and electronics, and check the line before the last Save: "all passed on android now".
So the failure did not repeat. Its cause is not proved: a wrong compass direction from the phone and a wrong aim both fit. If it comes back, record the raw sensor values.

## Glass lens on the Android phone, with `?target=0,10`

2026-12-23, Kostas: "lens looks right on android". He was asked to look at the size, an unbroken straight edge and the colours. No screenshot.

## Live site after the merge (AC-13, AC-14), 2026-12-23

- Headless Chrome on `https://kkatsi.github.io/overhead/`: no manifest or installability errors, 15 files stored, opens offline.
- iPhone, Safari, airplane mode after one visit. Kostas: "it opens offline on iphone".
- iPhone, from the home screen icon, online. Kostas was asked to look at the icon, the name, the missing Safari bars, the camera behind the clock and hidden buttons: "it looks right from the home screen icon".
- iPhone, from the home screen icon, airplane mode, after one online opening. Kostas: "it opens offline from the icon too".
- Android phone, Chrome, airplane mode after one visit, on 2026-12-26. Kostas was asked whether the normal start screen shows: "starts".
