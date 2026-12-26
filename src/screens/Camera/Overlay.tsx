import { Show } from 'solid-js'
import type { OverlayModel } from './useOverlay'

/** The lines over the camera picture: the cross, the ring with its trail, and the leader to the callout. */
export function Overlay(props: { overlay: OverlayModel }) {
  return (
    <svg class="overlay" aria-hidden="true">
      <Show when={props.overlay.calibrating()}>
        <g class="unsure" transform={`translate(${props.overlay.aim().x} ${props.overlay.aim().y})`}>
          <circle r="150" />
          <circle class="dot" r="4" />
        </g>
      </Show>
      <Show when={props.overlay.aiming()}>
        <g class="aim" transform={`translate(${props.overlay.aim().x} ${props.overlay.aim().y})`}>
          <circle r="22" />
          <path d="M0 -30v12M0 18v12M-30 0h12M18 0h12" />
        </g>
      </Show>
      <Show when={props.overlay.found()}>
        {(iss) => (
          <>
            <polyline class="trail" points={iss().trail} />
            <g transform={`translate(${iss().x} ${iss().y})`}>
              <circle class="ring" r={iss().ringRadius} />
              <circle class="uncertainty" r={iss().uncertaintyRadius} />
            </g>
          </>
        )}
      </Show>
      <Show when={props.overlay.callout()}>
        {(callout) => (
          <>
            <path class="leader" d={callout().leader} />
            <circle class="leader-dot" cx={callout().dot.x} cy={callout().dot.y} r="2.5" />
          </>
        )}
      </Show>
    </svg>
  )
}
