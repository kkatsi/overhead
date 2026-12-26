import type { Orbit } from '../../app/start-state'
import type { Grants } from '../../device/permissions'
import { modeOf } from '../../domain/view'
import type { StartState } from '../Start/start-text'
import { edgePoint } from './overlay-layout'

export type Known = Orbit | StartState
export const rule = (grants: Grants) => [grants.camera, modeOf, edgePoint]
