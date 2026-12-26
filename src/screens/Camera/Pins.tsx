import { Show } from 'solid-js'
import { IssIcon } from './IssIcon'
import type { OverlayModel } from './useOverlay'

/** What sticks to a point of the sky: the ISS with its callout, or the arrow towards it. */
export function Pins(props: { overlay: OverlayModel; day: boolean }) {
  return (
    <>
      <Show when={props.overlay.found()}>
        {(iss) => (
          <div
            class={['icon', { below: iss().below }]}
            style={{ transform: `translate(${iss().x}px, ${iss().y}px) translate(-50%, -50%)` }}
          >
            <IssIcon day={props.day} label={iss().label} />
          </div>
        )}
      </Show>
      <Show when={props.overlay.callout()}>
        {(callout) => (
          <div class="chip glass" aria-hidden="true" style={callout().place}>
            <strong>ISS</strong> · {callout().distance}
            <br />
            <span class="quiet">{callout().detail}</span>
          </div>
        )}
      </Show>
      <Show when={props.overlay.edge()}>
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
