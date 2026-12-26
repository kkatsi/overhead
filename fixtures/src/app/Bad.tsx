import { createMemo } from 'solid-js' // forbidden
import { effect } from '@solidjs/web' // forbidden
import qrcode from 'qrcode-generator' // forbidden
import { startState } from './start-state' // forbidden
import { useStart } from '../screens/Start/useStart' // forbidden

export const used = [createMemo, effect, qrcode, startState, useStart]
export const Bad = () => <p>{document.title}</p> // forbidden
