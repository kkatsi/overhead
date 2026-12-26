<img src="public/icons/icon-192.png" alt="" width="96" height="96">

# overhead

A web app that points your phone at the International Space Station.

**Open it on your phone: https://kkatsi.github.io/overhead/**

Tap "Find the ISS", hold the phone up and follow the arrow. When the station is in view, a ring locks onto its place in the camera picture. It works at any time: by day, and also when the station is below the horizon and you have to point the phone at the floor. The app also tells you when you can next see the ISS with your own eyes.

<img src="docs/lock-on.gif" alt="Screen recording: the arrow points left, the phone turns, and the ring locks onto the ISS in a night sky" width="300">

Recorded on an iPhone with a simulated time and place: a bright pass over Lisbon.

## Privacy

Your location never leaves your device. There are no accounts, no analytics and no backend. The app makes two kinds of requests to other sites:

- It downloads the orbit of the ISS from CelesTrak.
- If you open the live video, it loads NASA's stream from YouTube.

## How it works

- **Orbit:** the app downloads the current orbital elements of the ISS from [CelesTrak](https://celestrak.org/) and keeps them for 12 hours. It then works out the position on your phone with the SGP4 model, using [satellite.js](https://github.com/shashwatak/satellite-js). The tests compare the results with [Skyfield](https://rhodesmill.org/skyfield/).
- **Aiming:** compass and tilt sensors give the direction of the camera. The app projects the position of the ISS into the camera picture and draws it there. The dashed ring shows how far off the compass may be.
- **Visible passes:** you can see the ISS when your sky is dark and the station is still in sunlight. The app searches the next 10 days for such a pass.
- **Glass lens:** the picture inside the ring is magnified by a small WebGL shader. On slow phones, a plain ring takes its place.
- **Offline:** after one visit, the app opens without a connection. An old orbit gets less accurate over the weeks.

## Code structure

Views render, hooks orchestrate, services decide. That is the component pattern of [Jettison](https://github.com/kkatsi/jettison-react), my React architecture, here in Solid.

- `src/screens` and `src/app`: `X.tsx` renders, and `useX.ts` beside it holds the state, sensors and timers. The rules are plain, tested functions.
- `src/domain`: orbit, AR and view rules, without Solid or the browser. `src/device`: sensors, camera, WebGL and network. `src/ui`: shared parts. Styles are CSS modules beside their component.
- `npm run lint` checks the import directions.

## Browser support

| | |
|---|---|
| iPhone, Safari | Tested on one iPhone |
| Android, Chrome | Tested on one Android phone |
| Computer | Shows where the ISS is and a QR code for your phone |

You can add the app to your home screen. A phone compass is easily disturbed by metal and electronics. If the ring seems off, step away from them and move the phone in a figure 8.

## Run it yourself

You need Node 22.12 or newer.

```sh
npm ci
npm run dev -- --host
```

Open the network address it prints on your phone and accept the certificate warning. Browsers allow the camera, location and sensors only over HTTPS, so the dev server uses a certificate it signs itself.

`npm test` runs the tests and `npm run build` writes the site to `dist`.

## Credits

Orbit data from CelesTrak. Country and ocean outlines from [Natural Earth](https://www.naturalearthdata.com/). Font: [Unbounded](https://fonts.google.com/specimen/Unbounded). Built with [Solid](https://www.solidjs.com/) and [Vite](https://vite.dev/).

This project is not affiliated with NASA.

## Licence

[MIT](LICENSE)
