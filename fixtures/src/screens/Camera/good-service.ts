import type { Grants } from '../../device/permissions'
import { modeOf } from '../../domain/view'
import { edgePoint } from './overlay-layout'

export const rule = (grants: Grants) => [grants.camera, modeOf, edgePoint]
