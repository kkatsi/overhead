// The architecture as lint rules. `fixtures/` breaks each one on purpose, and `fixtures/lint.test.mjs`
// proves that it fires. When two overrides match a file, the later one wins.

/** No runtime import from these. A type may come from anywhere. */
const never = (message, folders, packages = []) => ({
  patterns: [
    {
      group: [...folders.map((name) => `**/${name}/**`), ...packages.flatMap((name) => [name, `${name}/**`])],
      allowTypeImports: true,
      message,
    },
  ],
})
const rule = (options) => ({ 'no-restricted-imports': ['error', options] })
const SOLID = ['solid-js', '@solidjs/web']

const uiLayer = never('Shared parts know no screen.', ['app', 'screens'])
const screenLayer = never('Screens do not know the app.', ['app'])
const view = never('A view renders. Its hook calls the domain and the device.', ['domain', 'device'])
const state = {
  name: 'solid-js',
  importNames: ['createSignal', 'createMemo', 'createEffect', 'createStore'],
  message: 'A view renders. State belongs in its hook.',
}
const viewIn = (layer) => rule({ paths: [state], patterns: [...layer.patterns, ...view.patterns] })

export default {
  categories: { correctness: 'error' },
  // Solid assigns a `ref` variable from the JSX, which this rule can't see.
  rules: { 'no-unassigned-vars': 'off' },
  overrides: [
    {
      files: ['**/src/domain/**'],
      rules: rule(never('The domain is plain TypeScript.', ['app', 'screens', 'ui', 'device'], SOLID)),
    },
    {
      files: ['**/src/device/**'],
      rules: rule(never('Device code knows only the domain.', ['app', 'screens', 'ui'], SOLID)),
    },
    { files: ['**/src/ui/**/*.ts'], rules: rule(uiLayer) },
    { files: ['**/src/ui/**/*.tsx'], rules: viewIn(uiLayer) },
    { files: ['**/src/screens/**/*.ts'], rules: rule(screenLayer) },
    { files: ['**/src/screens/**/*.tsx'], rules: viewIn(screenLayer) },
    { files: ['**/src/app/**/*.tsx'], rules: viewIn({ patterns: [] }) },
    { files: ['**/*.test.ts'], rules: { 'no-restricted-imports': 'off' } },
  ],
}
