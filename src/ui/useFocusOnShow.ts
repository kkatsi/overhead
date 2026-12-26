import { onSettled } from 'solid-js'

/** Returns the `ref` of the element that takes the focus when it shows. */
export function useFocusOnShow(): (element: HTMLElement) => void {
  let target!: HTMLElement
  onSettled(() => target.focus())
  return (element) => {
    target = element
  }
}
