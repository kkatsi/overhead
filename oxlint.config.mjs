// The architecture as lint rules: views render, hooks orchestrate, services decide.
// The pattern is from https://github.com/kkatsi/jettison-react (docs/03-component-pattern.md).
// `fixtures/` breaks every rule here on purpose, and `fixtures/lint.test.mjs` proves that each one fires.
//
// When two overrides match a file, the later one replaces the rule of the earlier one. So each kind of
// file lists everything that applies to it.
import { readdirSync, readFileSync } from 'node:fs'

const { dependencies } = JSON.parse(readFileSync(new URL('package.json', import.meta.url), 'utf8'))

const SCREENS = readdirSync(new URL('src/screens/', import.meta.url))

/** Folders that may not be imported. A type may come from anywhere. */
const folders = (names, message) => ({
  group: names.map((name) => `**/${name}/**`),
  allowTypeImports: true,
  message,
})

/**
 * The only runtime dependencies that may be imported. Lists the others, because a pattern with
 * exceptions (`!name`) makes oxlint let the excepted imports past every other pattern too.
 */
const packages = (allowed, message) => ({
  group: Object.keys(dependencies)
    .filter((name) => !allowed.includes(name))
    .flatMap((name) => [name, `${name}/**`]),
  allowTypeImports: true,
  message,
})

const HOOK = {
  regex: '/use[A-Z][^/]*$',
  allowTypeImports: true,
  message: 'Only a view or another hook calls a hook.',
}
const VIEW = { regex: '/[A-Z][^/]*$', allowTypeImports: true, message: 'Only views import views.' }
const WORDS = {
  regex: '(-text|/guidance|/format)$',
  allowTypeImports: true,
  message: 'Services return codes. A hook turns them into words.',
}
const APP = folders(['app'], 'Only the app imports the app.')
const DEVICE = folders(['device'], 'Pass the data in. Only hooks touch a device.')

/** Everything but a view (`Name.tsx`) and a hook (`useName.ts`). */
const LOGIC_FILE = {
  regex: '^\\.{1,2}/(.*/)?([a-tv-z]|u[^s]|us[^e]|use[^A-Z])[^/]*$',
  allowTypeImports: true,
  message: 'A view imports only views and the hook in its own folder.',
}
const FOREIGN_HOOK = {
  regex: '^\\.\\./(.*/)?use[A-Z]',
  allowTypeImports: true,
  message: 'A view calls only the hook in its own folder.',
}
/** The only parts of Solid for a view. The rest of both packages is state, effects and internals. */
const SHOWN = ['solid-js', '@solidjs/web'].map((name) => ({
  name,
  allowImportNames: ['Dynamic', 'For', 'Match', 'Portal', 'Show', 'Switch'],
  allowTypeImports: true,
  message: 'State and effects belong in the hook.',
}))

const imports = (patterns, paths = []) => ({ 'no-restricted-imports': ['error', { paths, patterns }] })

const noGlobals = {
  'no-restricted-globals': [
    'error',
    ...[
      'addEventListener',
      'cancelAnimationFrame',
      'clearInterval',
      'clearTimeout',
      'devicePixelRatio',
      'document',
      'fetch',
      'innerHeight',
      'innerWidth',
      'localStorage',
      'location',
      'matchMedia',
      'navigator',
      'removeEventListener',
      'requestAnimationFrame',
      'screen',
      'sessionStorage',
      'setInterval',
      'setTimeout',
      'window',
    ].map((name) => ({ name, message: 'The browser belongs in a hook or in src/device.' })),
  ],
}

const NO_PACKAGE = packages([], 'Rules and words use no package.')
const SOLID = packages(['solid-js', '@solidjs/web'], 'Views and hooks use no package but Solid.')

const service = [DEVICE, WORDS, HOOK, VIEW]
const text = [DEVICE, HOOK, VIEW]
const view = [LOGIC_FILE, FOREIGN_HOOK]
/** What screens share knows no screen. */
const shared = [folders(['app', 'screens'], 'Shared parts import no screen and no app.')]

/** The rules for one screen's folder, or for any file in `screens` when `own` is null. */
function screenRules(own) {
  const folder = own ? `**/src/screens/${own}/**` : '**/src/screens/**'
  const others = SCREENS.filter((name) => name !== own)
  const inScreen = [APP, folders(others, 'Screens never import each other.')]
  return [
    { files: [`${folder}/*.ts`], rules: { ...noGlobals, ...imports([...service, ...inScreen, NO_PACKAGE]) } },
    { files: [`${folder}/*-text.ts`], rules: imports([...text, ...inScreen, NO_PACKAGE]) },
    {
      files: [`${folder}/use*.ts`],
      rules: { 'no-restricted-globals': 'off', ...imports([VIEW, ...inScreen, SOLID]) },
    },
    {
      files: [`${folder}/qr-code.ts`],
      rules: imports([...service, ...inScreen, packages(['qrcode-generator'], 'Only the QR code generator.')]),
    },
    { files: [`${folder}/*.tsx`], rules: { ...noGlobals, ...imports([...view, ...inScreen, SOLID], SHOWN) } },
  ]
}

export default {
  categories: { correctness: 'error' },
  overrides: [
    {
      files: ['**/src/domain/**'],
      rules: {
        ...noGlobals,
        ...imports([
          folders(['app', 'screens', 'device', 'ui'], 'The domain is the lowest layer.'),
          packages(['satellite.js'], 'The domain knows no package but satellite.js.'),
        ]),
      },
    },
    {
      files: ['**/src/device/**'],
      rules: imports([
        folders(['app', 'screens', 'ui'], 'Device code imports only the domain.'),
        packages(['satellite.js'], 'Device code knows no package but satellite.js.'),
      ]),
    },

    { files: ['**/src/app/**/*.ts'], rules: { ...noGlobals, ...imports([...service, NO_PACKAGE]) } },
    { files: ['**/src/app/**/*-text.ts'], rules: imports([...text, NO_PACKAGE]) },
    {
      // May import a view, because the desktop screen is loaded on demand.
      files: ['**/src/app/**/use*.ts'],
      rules: {
        'no-restricted-globals': 'off',
        ...imports([packages(['solid-js', '@solidjs/web', 'satellite.js'], 'Only Solid and satellite.js.')]),
      },
    },
    { files: ['**/src/app/**/*.tsx'], rules: { ...noGlobals, ...imports([...view, SOLID], SHOWN) } },

    // First for any file, then again for each screen, which may import its own folder.
    ...[null, ...SCREENS].flatMap(screenRules),

    { files: ['**/src/ui/**/*.ts'], rules: { ...noGlobals, ...imports([...text, ...shared, NO_PACKAGE]) } },
    {
      files: ['**/src/ui/**/use*.ts'],
      rules: { 'no-restricted-globals': 'off', ...imports([DEVICE, VIEW, ...shared, SOLID]) },
    },
    {
      files: ['**/src/ui/**/*.tsx'],
      rules: { ...noGlobals, ...imports([LOGIC_FILE, ...shared, SOLID], SHOWN) },
    },

    // Tests may reach for anything.
    { files: ['**/*.test.ts'], rules: { 'no-restricted-imports': 'off', 'no-restricted-globals': 'off' } },
  ],
}
