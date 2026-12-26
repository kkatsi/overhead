import type { JSX } from '@solidjs/web'
import { CALIBRATE } from './camera-text'

export function Calibrate(props: {
  tight: boolean
  ref: (box: HTMLDivElement) => void
  onSkip: () => void
  children?: JSX.Element
}) {
  return (
    <div class={['card glass', { tight: props.tight }]} ref={props.ref}>
      {props.children}
      <p class="card-headline">{CALIBRATE.headline}</p>
      <p class="card-note">{CALIBRATE.advice}</p>
      <button class="button glass" type="button" onClick={() => props.onSkip()}>
        Skip for now
      </button>
    </div>
  )
}

export function Figure8() {
  return (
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
  )
}
