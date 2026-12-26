import { createSignal } from 'solid-js' // forbidden
import { issState } from '../../domain/orbit/iss' // forbidden
import { getTle } from '../../device/tle' // forbidden
import { startState } from '../../app/start-state' // forbidden

export const Bad = () => <p>{[createSignal, issState, getTle, startState].length}</p>
