import qrcode from 'qrcode-generator'

/** Scanners expect an empty margin this wide. */
const QUIET_MODULES = 4

/** An SVG path with one unit per module, and the view box that adds the margin. */
export function qrCode(text: string): { path: string; viewBox: string } {
  const code = qrcode(0, 'M')
  code.addData(text)
  code.make()
  const count = code.getModuleCount()
  const modules = Array.from({ length: count ** 2 }, (_, i) => [Math.floor(i / count), i % count] as const)
  const dark = modules.filter(([row, column]) => code.isDark(row, column))
  const size = count + 2 * QUIET_MODULES
  return {
    path: dark.map(([row, column]) => `M${column} ${row}h1v1h-1z`).join(''),
    viewBox: `${-QUIET_MODULES} ${-QUIET_MODULES} ${size} ${size}`,
  }
}
