import { Show } from 'solid-js'
import type { CardContent } from './guidance'

export function NextPass(props: { next: NonNullable<CardContent['next']> }) {
  return (
    <div class="next-pass">
      <svg aria-hidden="true" width="44" height="44" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r="19" />
        <Show when={props.next.share !== null}>
          <circle
            class="share"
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
