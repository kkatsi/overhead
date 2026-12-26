import { For } from 'solid-js'
import css from './IssIcon.module.css'

const WING_COLUMNS = [10.5, 28.5, 82.5, 100.5]
const WING_ROWS = [
  { y: 3, seams: [9.8, 15.5, 21.2] },
  { y: 33, seams: [38.8, 44.5, 50.2] },
]

export function IssIcon(props: { day: boolean; label: string }) {
  return (
    <svg
      class={[css.icon, props.day && css.day]}
      role="img"
      aria-label={props.label}
      width="104"
      height="52"
      viewBox="0 0 120 60"
    >
      <For each={WING_COLUMNS}>
        {(x) => (
          <For each={WING_ROWS}>
            {({ y, seams }) => (
              <>
                <rect class={css.wing} x={x} y={y} width="9" height="24" rx="0.5" />
                <For each={seams}>
                  {(seam) => <line class={css.seam} x1={x} y1={seam} x2={x + 9} y2={seam} />}
                </For>
              </>
            )}
          </For>
        )}
      </For>
      <g class={css.body}>
        <rect x="6" y="29" width="108" height="2" rx="1" />
        <rect x="41" y="18" width="5" height="10" />
        <rect x="74" y="18" width="5" height="10" />
        <rect x="54" y="12" width="12" height="36" rx="3" />
        <rect x="47" y="26" width="26" height="8" rx="3" />
      </g>
    </svg>
  )
}
