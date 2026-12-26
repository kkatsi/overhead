import { Portal, type JSX } from '@solidjs/web'
import { Show } from 'solid-js'
import type { Mode } from '../../domain/view'
import { NextPass } from '../../ui/NextPass'
import { Card } from './Card'
import { useGood } from './useGood'

export function Good(props: { mode: Mode; children: JSX.Element }) {
  const good = useGood()
  return (
    <Show when={good.length}>
      <Card mode={props.mode}>{props.children}</Card>
      <Portal>
        <NextPass />
      </Portal>
    </Show>
  )
}
