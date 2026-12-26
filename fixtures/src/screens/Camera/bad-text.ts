import { Show } from 'solid-js' // forbidden
import { getTle } from '../../device/tle' // forbidden
import { useCamera } from './useCamera' // forbidden
import { Camera } from './Camera' // forbidden
import { startText } from '../Start/start-text' // forbidden
import { appText } from '../../app/app-text' // forbidden

export const used = [Show, getTle, useCamera, Camera, startText, appText]
export const locale = navigator.language // forbidden
