import qrcode from 'qrcode-generator'
import { createSignal } from 'solid-js' // forbidden
import { getTle } from '../../device/tle' // forbidden
import { formatDistance } from '../../ui/format' // forbidden
import { useDesktop } from './useDesktop' // forbidden
import { Desktop } from './Desktop' // forbidden
import { startState } from '../../app/start-state' // forbidden
import { rules } from '../Start/start-rules' // forbidden

export const used = [qrcode, createSignal, getTle, formatDistance, useDesktop, Desktop, startState, rules]
export const site = location.href // forbidden
