import { isServer } from '@solidjs/web'
import { onSettled } from 'solid-js'

export const useGood = () => isServer || onSettled(() => document.body.focus())
