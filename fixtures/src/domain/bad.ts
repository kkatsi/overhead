import { createMemo } from 'solid-js' // forbidden
import { getTle } from '../device/tle' // forbidden
import { formatDistance } from '../ui/format' // forbidden
import { statusOf } from '../screens/Camera/status' // forbidden
import { startState } from '../app/start-state' // forbidden

export const used = [createMemo, getTle, formatDistance, statusOf, startState]
export const here = navigator.language // forbidden
