import type { Orbit } from '../app/start-state'
import type { Mode } from '../domain/view'
import type { Status } from '../screens/Camera/status'
import { formatDistance } from './format'

export type Known = Orbit | Status
export const words = (mode: Mode) => [mode, formatDistance]
