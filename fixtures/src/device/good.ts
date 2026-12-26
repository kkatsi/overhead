import type { Orbit } from '../app/start-state'
import { lensUv } from '../domain/lens-uv'
import type { Status } from '../screens/Camera/status'
import type { CardContent } from '../ui/guidance'

export type Known = Orbit | Status | CardContent
export const width = () => [lensUv, window.innerWidth]
