import qrcode from 'qrcode-generator' // forbidden
import { Camera } from './Camera' // forbidden
import { useStart } from '../Start/useStart' // forbidden
import { startState } from '../../app/start-state' // forbidden

export const used = [qrcode, Camera, useStart, startState]
