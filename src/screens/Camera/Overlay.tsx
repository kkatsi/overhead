import { Show } from 'solid-js'
import { IssIcon } from './IssIcon'
import { useOverlay, type OverlayProps } from './useOverlay'

/** What is drawn over the camera picture: the cross, the ISS with its ring and callout, or the arrow to it. */
export function Overlay(props: OverlayProps) {
  const overlay = useOverlay(props)
  return (
    <>
      <svg class="overlay" aria-hidden="true">
        <Show when={props.calibrating}>
          <g class="unsure" transform={`translate(${overlay.aim().x} ${overlay.aim().y})`}>
            <circle r="150" />
            <circle class="dot" r="4" />
          </g>
        </Show>
        <Show when={!props.calibrating && !props.frame?.locked}>
          <g class="aim" transform={`translate(${overlay.aim().x} ${overlay.aim().y})`}>
            <circle r="22" />
            <path d="M0 -30v12M0 18v12M-30 0h12M18 0h12" />
          </g>
        </Show>
        <Show when={overlay.found()}>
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
        <Show when={overlay.callout()}>
          {(callout) => (
            <>
              <path class="leader" d={callout().leader} />
              <circle class="leader-dot" cx={callout().dot.x} cy={callout().dot.y} r="2.5" />
            </>
          )}
        </Show>
      </svg>
      <Show when={overlay.found()}>
        {(iss) => (
          <div
            class={['icon', { below: iss().below }]}
            style={{ transform: `translate(${iss().x}px, ${iss().y}px) translate(-50%, -50%)` }}
          >
            <IssIcon day={props.day} label={iss().label} />
          </div>
        )}
      </Show>
      <Show when={overlay.callout()}>
        {(callout) => (
          <div class="chip glass" aria-hidden="true" style={callout().style}>
            <strong>ISS</strong> · {callout().distance}
            <br />
            <span class="quiet">{callout().detail}</span>
          </div>
        )}
      </Show>
      <Show when={overlay.edge()}>
        {(edge) => (
          <div
            class={['edge', { right: edge().right }]}
            aria-hidden="true"
            style={{ transform: `translate(${edge().x}px, ${edge().y}px)` }}
          >
            <div class="arrow glass">
              <svg
                width="28"
                height="28"
                viewBox="0 0 28 28"
                style={{ transform: `rotate(${edge().rotationDeg}deg)` }}
              >
                <path d="M14 3l8 12h-5v10h-6V15H6z" />
              </svg>
            </div>
            <div class="arrow-label">
              ISS
              <br />
              <span class="quiet">off-screen</span>
            </div>
          </div>
        )}
      </Show>
    </>
  )
}
