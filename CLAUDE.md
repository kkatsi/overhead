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
- Views render, hooks orchestrate, services decide (jettison-react's component pattern). A view calls only a hook from its own folder; rules are plain tested functions that return codes; `*-text.ts`, `guidance.ts` and `format.ts` turn codes into words. `oxlint.config.mjs` enforces it, and `fixtures/` proves each rule.
- Imports go one way: `app` to `screens` to `ui` and `device` to `domain`. `src/domain` (orbit, AR, view rules) stays pure and tested; browser APIs only in `src/device` and in hooks (`main.tsx` and `debug.ts`, the entry points, are exempt).
- Before any UI work, load the `design-taste-frontend` skill and read `../tasks/lessons.md`.
- Sensor behaviour is only proven on real phones: iPhone Safari and Android Chrome.
