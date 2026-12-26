import type { JSX } from '@solidjs/web'

export function Screen(props: { chip: string; children: JSX.Element }) {
  return (
    <div class="screen">
      <span class="screen-chip glass">{props.chip}</span>
      {props.children}
    </div>
  )
}
