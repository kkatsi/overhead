# Recording for the README

Open this link on your iPhone:

https://kkatsi.github.io/overhead/#at=2026-12-30T07:16:00Z&from=38.72,-9.14

Worked out on 23 December 2026. Use it until the evening of 26 December. After that, work it out again.

The link makes the app think it is in Lisbon, during a pass when the ISS is bright. **The ISS is not really there**, so you won't see it in the sky with your own eyes.

## Where to point

| Time after the page loads | Face | Point the phone |
|---|---|---|
| Start | west (278°) | 23° up, a quarter of the way from the horizon to straight up |
| 1 minute | west-south-west (250°) | 34° up |
| 2 minutes | south-south-west (204°) | 35° up |
| 3 minutes | south (174°) | 24° up |

It moves to the left. After 3 minutes, reload and start again.

## What to do

1. Go outdoors at night, to a place with a dark sky to the west and south. Nothing recognisable may be in the picture: no buildings, signs or skyline.
2. Turn on Do Not Disturb.
3. Open the link in a **new tab**. In a tab where the app is already open, the link may not take effect.
4. Do one try without recording and allow camera, location and motion.
5. Reload the page. Do this before **every** take, because the reload sets the clock back to the start.
6. Face north-west, so that the ISS starts off screen to the left.
7. Start the screen recording and go back to the page.
8. Tap "Find the ISS". If the phone asks again, allow camera, location and motion.
9. Follow the arrow until the top of the screen says "LOCKED". Hold for a few seconds. About 10 seconds from the arrow to the end is enough.
10. Stop the recording and hand over the video.

The README clip must start after the start page and the permission questions, because the start page shows the time in your own time zone. Cut off the iPhone's status bar too, because it shows the real time.

## Result

Kostas filmed it on the iPhone on 25 December 2026. `docs/lock-on.gif` is the second take, 51.9 s to 61.5 s of the screen recording: 9.6 s, 12 frames a second, 360 px wide, 2.8 MB. The status bar and Safari's bar are cut off, and it starts after the permission questions.

The background shows trees, street lights and a small, dark building with lights. Kostas looked at this and approved it: "im happy its not recognizable".

## Technical note

- Orbit: CelesTrak TLE for 25544, epoch 2026-12-23 06:03:41 UTC.
- Pass over 38.72, -9.14, from `nextVisiblePass` (visible and at least 10° up): 2026-12-30 07:14:30 to 07:20:39 UTC. Highest point 37.1° at 07:17:33.
- `#at` is 07:16:00 UTC. From then until 07:19:00 the ISS stays between 22.8° and 37.1° up, and it is visible until 07:22:48.
- Two passes from this orbit fit for all 3 minutes before the new year. The one on 29 December was left out: the ISS leaves Earth's shadow only 7 seconds before its first fitting start.
- Checked in headless Chrome on the live site, with fake sensors and a fake camera: locked and visible 10 s after loading, and still 181 s after loading.
