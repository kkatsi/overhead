import type { JSX } from '@solidjs/web'
import { For, Show } from 'solid-js'
import type { CardContent } from './guidance'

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
        <dt>NEXT TIME YOU CAN SEE IT</dt>
        <dd>{props.next.value}</dd>
      </dl>
    </div>
  )
}
