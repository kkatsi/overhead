import { twoline2satrec, type SatRec } from 'satellite.js'
import { issState } from './orbit/iss'

export const at = (line1: string, line2: string): [SatRec, unknown] => [twoline2satrec(line1, line2), issState]
