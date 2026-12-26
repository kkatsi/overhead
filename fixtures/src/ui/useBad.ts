import qrcode from 'qrcode-generator' // forbidden
import { getTle } from '../device/tle' // forbidden
import { NextPass } from './NextPass' // forbidden
import { useStart } from '../screens/Start/useStart' // forbidden

export const used = [qrcode, getTle, NextPass, useStart]
