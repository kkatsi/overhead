import { Show } from 'solid-js'
import type { DiagramShape } from './diagram-shape'
import css from './Diagram.module.css'

export function Diagram(props: { shape: DiagramShape; label: string }) {
  return (
    <svg
      class={css.diagram}
      role="img"
      aria-label={props.label}
      viewBox="0 0 342 170"
      preserveAspectRatio="xMidYMid slice"
    >
      <line class={css.horizon} x1="0" y1={props.shape.horizon} x2="342" y2={props.shape.horizon} />
      <path class={css.dome} d={props.shape.dome} />
      <line
        class={css.sight}
        x1={props.shape.you.x}
        y1={props.shape.horizon}
        x2={props.shape.iss.x}
        y2={props.shape.iss.y}
      />
      <path class={css.angle} d={props.shape.angle} />
      <Show when={props.shape.degrees}>
        {(at) => (
          <text x={at().x} y={at().y}>
            {at().value}°
          </text>
        )}
      </Show>
      <circle class={css.iss} cx={props.shape.iss.x} cy={props.shape.iss.y} r="6" />
      <circle class={css.sight} cx={props.shape.iss.x} cy={props.shape.iss.y} r="14" />
      <text x={props.shape.you.x} y={props.shape.you.y} text-anchor="middle">
        YOU
      </text>
    </svg>
  )
}
