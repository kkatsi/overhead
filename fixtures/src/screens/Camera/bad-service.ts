import { createSignal } from 'solid-js' // forbidden
import { getTle } from '../../device/tle' // forbidden
import { formatDistance } from '../../ui/format' // forbidden
import { cardContent } from '../../ui/guidance' // forbidden
import { statusText } from './camera-text' // forbidden
import { useCamera } from './useCamera' // forbidden
import { Camera } from './Camera' // forbidden
import { startText } from '../Start/start-rules' // forbidden
import { startState } from '../../app/start-state' // forbidden

export const used = [createSignal, getTle, formatDistance, cardContent, statusText, useCamera, Camera, startText, startState]
export const width = window.innerWidth // forbidden
