import { Show } from 'solid-js'
import type { CardContent } from './guidance'
import css from './NextPass.module.css'
import shared from './shared.module.css'

export function NextPass(props: {
  next: NonNullable<CardContent['next']>
  size?: 'tight' | 'large'
}) {
  return (
    <div class={[css.nextPass, props.size && css[props.size]]}>
      <svg aria-hidden="true" width="44" height="44" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r="19" />
        <Show when={props.next.share !== null}>
          <circle
            class={shared.share}
            cx="22"
            cy="22"
            r="19"
            pathLength="1"
            stroke-dasharray={`${props.next.share} 1`}
          />
        </Show>
      </svg>
      <dl>
        <dt>{props.next.label}</dt>
        <dd>{props.next.value}</dd>
      </dl>
    </div>
  )
}
