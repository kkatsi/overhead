import type { JSX } from '@solidjs/web'
import { onSettled } from 'solid-js'

/** Takes the focus, so a screen reader starts at what is new. */
export function Headline(props: { children: JSX.Element }) {
  let headline!: HTMLHeadingElement
  onSettled(() => headline.focus())
  return (
    <h1 tabindex="-1" ref={headline}>
      {props.children}
    </h1>
  )
}
