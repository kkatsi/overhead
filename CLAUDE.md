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
- Test: `npm test`
- Typecheck: `npm run typecheck`
- Build: `npm run build`

## Project Rules

- Global constraints in the plan apply to every item (dependencies, colours, type, radii, copy, privacy).
- Orbit, AR and state code stays pure and tested; browser APIs only in `src/device` and `src/ui`.
- Before any UI work, load the `design-taste-frontend` skill and read `../tasks/lessons.md`.
- Sensor behaviour is only proven on real phones: iPhone Safari and Android Chrome.
