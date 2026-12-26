import type { Mode } from '../../domain/view'
import { formatDistance } from '../../ui/format'

export const words = (mode: Mode) => [mode, formatDistance]
