import { Show } from 'solid-js'
import { IssIcon } from './IssIcon'
import { useOverlay, type OverlayProps } from './useOverlay'
import shared from '../../ui/shared.module.css'
import css from './Overlay.module.css'

/** What is drawn over the camera picture: the cross, the ISS with its ring and callout, or the arrow to it. */
export function Overlay(props: OverlayProps) {
  const overlay = useOverlay(props)
  return (
    <>
      <svg class={[css.overlay, props.day && css.day]} aria-hidden="true">
        <Show when={props.calibrating}>
          <g class={css.unsure} transform={`translate(${overlay.aim().x} ${overlay.aim().y})`}>
            <circle r="150" />
            <circle class={css.dot} r="4" />
          </g>
        </Show>
        <Show when={!props.calibrating && !props.frame?.locked}>
          <g class={css.aim} transform={`translate(${overlay.aim().x} ${overlay.aim().y})`}>
            <circle r="22" />
            <path d="M0 -30v12M0 18v12M-30 0h12M18 0h12" />
          </g>
        </Show>
        <Show when={overlay.found()}>
          {(iss) => (
            <>
              <polyline class={css.trail} points={iss().trail} />
              <g transform={`translate(${iss().x} ${iss().y})`}>
                <circle class={css.ring} r={iss().ringRadius} />
                <circle class={css.uncertainty} r={iss().uncertaintyRadius} />
              </g>
            </>
          )}
        </Show>
        <Show when={overlay.callout()}>
          {(callout) => (
            <>
              <path class={css.leader} d={callout().leader} />
              <circle class={css.leaderDot} cx={callout().dot.x} cy={callout().dot.y} r="2.5" />
            </>
          )}
        </Show>
      </svg>
      <Show when={overlay.found()}>
        {(iss) => (
          <div
            class={[css.icon, iss().below && css.below]}
            style={{ transform: `translate(${iss().x}px, ${iss().y}px) translate(-50%, -50%)` }}
          >
            <IssIcon day={props.day} label={iss().label} />
          </div>
        )}
      </Show>
      <Show when={overlay.callout()}>
        {(callout) => (
          <div class={[shared.glass, shared.chip, css.callout]} aria-hidden="true" style={callout().style}>
            <strong>ISS</strong> · {callout().distance}
            <br />
            <span class={css.quiet}>{callout().detail}</span>
          </div>
        )}
      </Show>
      <Show when={overlay.edge()}>
        {(edge) => (
          <div
            class={[css.edge, edge().right && css.right]}
            aria-hidden="true"
            style={{ transform: `translate(${edge().x}px, ${edge().y}px)` }}
          >
            <div class={[shared.glass, css.arrow]}>
              <svg
                width="28"
                height="28"
                viewBox="0 0 28 28"
                style={{ transform: `rotate(${edge().rotationDeg}deg)` }}
              >
                <path d="M14 3l8 12h-5v10h-6V15H6z" />
              </svg>
            </div>
            <div class={css.arrowLabel}>
              ISS
              <br />
              <span class={css.quiet}>off-screen</span>
            </div>
          </div>
        )}
      </Show>
    </>
  )
}
