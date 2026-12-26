import { createEffect } from 'solid-js' // forbidden
import { issState } from '../domain/orbit/iss' // forbidden
import { getTle } from '../device/tle' // forbidden

export const Bad = () => <p>{[createEffect, issState, getTle].length}</p>
