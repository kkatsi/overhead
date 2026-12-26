import type { JSX } from '@solidjs/web'
import css from './Screen.module.css'
import shared from './shared.module.css'

export function Screen(props: { chip: string; children: JSX.Element }) {
  return (
    <div class={css.screen}>
      <span class={[shared.glass, shared.chip, css.chip]}>{props.chip}</span>
      {props.children}
    </div>
  )
}
