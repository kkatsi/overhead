import { onSettled } from 'solid-js' // forbidden
import qrcode from 'qrcode-generator' // forbidden
import { formatDistance } from './format' // forbidden
import { useStart } from '../screens/Start/useStart' // forbidden
import { Start } from '../screens/Start/Start' // forbidden

export const used = [onSettled, qrcode, formatDistance, useStart, Start]
export const Bad = () => <p>{document.title}</p> // forbidden
