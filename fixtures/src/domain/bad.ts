import { createMemo } from 'solid-js' // forbidden
import { getTle } from '../device/tle' // forbidden
import type { Grants } from '../device/permissions' // forbidden
import { formatDistance } from '../ui/format' // forbidden
import { statusOf } from '../screens/Camera/status' // forbidden
import { startState } from '../app/start-state' // forbidden

export const used: [unknown, Grants | null] = [[createMemo, getTle, formatDistance, statusOf, startState], null]
export const here = navigator.language // forbidden
