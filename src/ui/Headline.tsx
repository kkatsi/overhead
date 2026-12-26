import type { JSX } from '@solidjs/web'
import { useFocusOnShow } from './useFocusOnShow'

/** Takes the focus, so a screen reader starts at what is new. */
export function Headline(props: { children: JSX.Element }) {
  const focused = useFocusOnShow()
  return (
    <h1 tabindex="-1" ref={focused}>
      {props.children}
    </h1>
  )
}
