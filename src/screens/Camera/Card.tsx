import type { JSX } from '@solidjs/web'
import { For, Show } from 'solid-js'
import type { CardContent } from '../../ui/guidance'
import { NextPass } from '../../ui/NextPass'
import shared from '../../ui/shared.module.css'
import css from './Card.module.css'

export function Card(props: {
  content: CardContent
  tight: boolean
  ref: (box: HTMLDivElement) => void
  children?: JSX.Element
}) {
  return (
    <div class={[shared.glass, css.card, props.tight && css.tight]} ref={props.ref}>
      <p class={css.headline}>
        {props.content.headline}
        <Show when={props.content.accent}>
          {(accent) => (
            <>
              <br />
              <span class={shared.accent}>{accent()}</span>
            </>
          )}
        </Show>
      </p>
      <Show when={props.content.readouts.length}>
        {(columns) => (
          <dl class={shared.readouts} style={{ '--columns': columns() }}>
            <For each={props.content.readouts} keyed={false}>
              {(readout) => (
                <div>
                  <dt>{readout().label}</dt>
                  <dd>{readout().value}</dd>
                </div>
              )}
            </For>
          </dl>
        )}
      </Show>
      <Show when={props.content.next}>{(next) => <NextPass next={next()} size={props.tight ? 'tight' : undefined} />}</Show>
      <Show when={props.content.note}>{(note) => <p class={shared.note}>{note()}</p>}</Show>
      {props.children}
    </div>
  )
}

export function CameraNote(props: { text: string }) {
  return <p class={[shared.note, css.cameraNote]}>{props.text}</p>
}
