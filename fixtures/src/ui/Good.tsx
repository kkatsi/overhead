import { Show } from 'solid-js'
import type { CardContent } from './guidance'
import { NextPass } from './NextPass'
import { useGood } from './useGood'

export function Good(props: { next: CardContent['next'] }) {
  useGood()
  return <Show when={props.next}>{(next) => <NextPass next={next()} />}</Show>
}
