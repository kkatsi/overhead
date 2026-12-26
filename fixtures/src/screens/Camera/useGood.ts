import { createSignal } from 'solid-js'
import { startOrientation } from '../../device/orientation'
import { modeOf } from '../../domain/view'
import { cardContent } from '../../ui/guidance'
import { statusText } from './camera-text'
import { useLens } from './useLens'

export function useGood() {
  const [size] = createSignal(window.innerWidth)
  return [size, startOrientation, modeOf, cardContent, statusText, useLens]
}
