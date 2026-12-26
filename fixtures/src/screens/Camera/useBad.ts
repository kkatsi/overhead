import qrcode from 'qrcode-generator' // forbidden
import { Camera } from './Camera' // forbidden
import { useStart } from '../Start/useStart' // forbidden
import { startIntro } from '../../screens/Start/start-text' // forbidden
import { startState } from '../../app/start-state' // forbidden

export const used = [qrcode, Camera, useStart, startIntro, startState]
