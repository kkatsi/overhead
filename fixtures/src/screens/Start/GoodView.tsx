import { onSettled, Show } from 'solid-js'
import type { Observer } from '../../domain/orbit/types'
import { Headline } from '../../ui/Headline'
import { startIntro } from './start-text'
import { useGood } from './useGood'

export function Good(props: { at: Observer }) {
  const good = useGood()
  onSettled(() => document.body.focus())
  return <Show when={good(props.at)}>{(state) => <Headline>{startIntro(state())}</Headline>}</Show>
}
