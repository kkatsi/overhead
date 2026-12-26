import type { Mode } from '../domain/view'
import { formatDistance } from './format'

export const words = (mode: Mode) => [mode, formatDistance]
