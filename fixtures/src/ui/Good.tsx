import { Dynamic } from '@solidjs/web'
import { Show, type Accessor } from 'solid-js'
import type { CardContent } from './guidance'
import { NextPass } from './NextPass'
import { useGood } from './useGood'

export function Good(props: { next: CardContent['next']; now: Accessor<Date> }) {
  useGood()
  return <Show when={props.next}>{(next) => <Dynamic component={NextPass} next={next()} />}</Show>
}
