import { twoline2satrec, type SatRec } from 'satellite.js'
import type { Orbit } from '../app/start-state'
import type { Grants } from '../device/permissions'
import type { Status } from '../screens/Camera/status'
import type { CardContent } from '../ui/guidance'
import { issState } from './orbit/iss'

export type Known = Orbit | Grants | Status | CardContent
export const at = (line1: string, line2: string): [SatRec, unknown] => [twoline2satrec(line1, line2), issState]
