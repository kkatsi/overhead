# overhead

A PWA that points your phone at the ISS. Personal open-source showcase, public at
https://github.com/kkatsi/overhead, deployed to https://kkatsi.github.io/overhead/.

- **Product spec:** `docs/superpowers/specs/2026-12-22-overhead-design.md`
- **Roadmap:** `prd/README.md` (items for `/accept roadmap:{id}`)
- **Implementation plan:** `docs/superpowers/plans/2026-12-22-overhead.md` (interfaces, tests, exact values per task)
- **Design docs:** `design/boards/*.dc.html` (canvas: https://claude.ai/artifact/QvF6g4mKJMAbzjDfmzrwTV), references in `design/refs/`

## Validation Commands

- Install: `npm ci`
- Dev (phone on LAN): `npm run dev -- --host`
- Lint: `npm run lint`
- Test: `npm test`
- Typecheck: `npm run typecheck`
- Build: `npm run build`

## Project Rules

- Global constraints in the plan apply to every item (dependencies, colours, type, radii, copy, privacy).
- Views render, hooks orchestrate, plain functions decide (jettison-react's component pattern, sized for a small app). State, sensors and timers live in `useX.ts` beside the view. Rules and texts are plain tested functions. A view may hold its own focus. Split a file only when a part has a job of its own, not to make it shorter.
- Imports go one way: `app` to `screens` to `ui` and `device` to `domain`. `src/domain` (orbit, AR, view rules) stays pure and tested. Views import neither `domain` nor `device`, except for types. `oxlint.config.mjs` checks this paragraph.
- Styles are CSS modules beside their component. Only `tokens.css` (all colours, sizes and fonts) and `global.css` (element defaults) are global. Everything in `src/ui` is in the layer `base`, so a screen's own styles win. A parent never restyles the inside of another component: give that component a prop, as `NextPass` has `size`.
- Before any UI work, load the `design-taste-frontend` skill and read `../tasks/lessons.md`.
- Sensor behaviour is only proven on real phones: iPhone Safari and Android Chrome.
