import { createSignal, onSettled } from 'solid-js' // forbidden
import qrcode from 'qrcode-generator' // forbidden
import { issState } from '../../domain/orbit/iss' // forbidden
import { getTle } from '../../device/tle' // forbidden
import { formatDistance } from '../../ui/format' // forbidden
import { statusOf } from './status' // forbidden
import { statusText } from './camera-text' // forbidden
import { useStart } from '../Start/useStart' // forbidden
import { useFocusOnShow } from '../../ui/useFocusOnShow' // forbidden
import { Start } from '../Start/Start' // forbidden
import { App } from '../../app/App' // forbidden

export const used = [createSignal, onSettled, qrcode, issState, getTle, formatDistance, statusOf, statusText, useStart, useFocusOnShow, Start, App]
export const Bad = () => <p>{navigator.language}</p> // forbidden
