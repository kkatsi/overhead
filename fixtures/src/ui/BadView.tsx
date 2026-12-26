import { createMemo } from 'solid-js' // forbidden
import { issState } from '../domain/orbit/iss' // forbidden
import { getTle } from '../device/tle' // forbidden
import { startIntro } from '../screens/Start/start-text' // forbidden

export const Bad = () => <p>{[createMemo, issState, getTle, startIntro].length}</p>
