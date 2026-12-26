import { createSignal } from 'solid-js' // forbidden
import { formatDistance } from '../ui/format' // forbidden
import { startIntro } from '../screens/Start/start-text' // forbidden
import { startState } from '../app/start-state' // forbidden

export const used = [createSignal, formatDistance, startIntro, startState]
