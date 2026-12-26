import { createSignal } from 'solid-js'
import { getTle } from '../../device/tle'
import { issState } from '../../domain/orbit/iss'

export const useGood = () => [createSignal, getTle, issState]
