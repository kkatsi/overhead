import { onSettled } from 'solid-js'

export const useGood = () => onSettled(() => document.body.focus())
