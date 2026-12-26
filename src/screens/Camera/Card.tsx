import type { JSX } from '@solidjs/web'
import { For, Show } from 'solid-js'
import type { CardContent } from '../../ui/guidance'
import { NextPass } from '../../ui/NextPass'

export function Card(props: {
  content: CardContent
  tight: boolean
  ref: (box: HTMLDivElement) => void
  children?: JSX.Element
}) {
  return (
    <div class={['card glass', { tight: props.tight }]} ref={props.ref}>
      <p class="card-headline">
        {props.content.headline}
        <Show when={props.content.accent}>
          {(accent) => (
            <>
              <br />
              <span class="accent">{accent()}</span>
            </>
          )}
        </Show>
      </p>
      <Show when={props.content.readouts.length}>
        {(columns) => (
          <dl class="readouts" style={{ '--columns': columns() }}>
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
      <Show when={props.content.next}>{(next) => <NextPass next={next()} />}</Show>
      <Show when={props.content.note}>{(note) => <p class="card-note">{note()}</p>}</Show>
      {props.children}
    </div>
  )
}

export function CameraNote(props: { text: string }) {
  return <p class="card-note camera-note">{props.text}</p>
}
