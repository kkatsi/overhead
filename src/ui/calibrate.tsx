import { Show } from 'solid-js'

const HEADLINE = 'Your compass is unsure.'
const ADVICE =
  'Move your phone in a slow figure 8, two or three times. Stay away from metal and cars.'

export const CALIBRATE_SPOKEN = `${HEADLINE} ${ADVICE}`

export function Calibrate(props: {
  figure: boolean
  tight: boolean
  ref: (box: HTMLDivElement) => void
  onSkip: () => void
}) {
  return (
    <div class={['card glass', { tight: props.tight }]} ref={props.ref}>
      <Show when={props.figure}>
        <svg
          class="figure-8"
          role="img"
          aria-label="Move the phone in a figure 8"
          width="120"
          height="60"
          viewBox="0 0 160 80"
        >
          <path d="M80 40C110 0 150 0 150 40C150 80 110 80 80 40C50 0 10 0 10 40C10 80 50 80 80 40Z" />
          <rect x="120" y="8" width="16" height="26" rx="4" transform="rotate(30 128 21)" />
        </svg>
      </Show>
      <p class="card-headline">{HEADLINE}</p>
      <p class="card-note">{ADVICE}</p>
      <button class="button glass" type="button" onClick={() => props.onSkip()}>
        Skip for now
      </button>
    </div>
  )
}
