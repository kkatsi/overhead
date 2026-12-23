import type { SatRec } from 'satellite.js'
import { createSignal, onSettled, Show } from 'solid-js'
import { nightSide } from '../orbit/passes'
import { videoContent, type VideoContent } from './guidance'

/** Links to NASA's page: the ids of its video streams change within weeks, so an embed would break. */
export function VideoSheet(props: { satrec: SatRec; clock: () => Date; onClose: () => void }) {
  let dialog!: HTMLDialogElement
  const [content, setContent] = createSignal<VideoContent | null>(null)

  onSettled(() => {
    const update = () => {
      const now = props.clock()
      setContent(videoContent(nightSide(props.satrec, now), now))
    }
    update()
    dialog.showModal()
    const timer = setInterval(update, 1000)
    return () => clearInterval(timer)
  })

  return (
    <dialog
      class="sheet glass"
      aria-labelledby="sheet-title"
      ref={dialog}
      onClose={() => props.onClose()}
      onClick={(event) => {
        // The content fills the dialog, so only a tap outside hits the dialog itself.
        if (event.target === dialog) dialog.close()
      }}
    >
      <div class="sheet-content">
        <div class="sheet-bar">
          <div>
            <p class="sheet-label">WHAT IT SEES</p>
            <h2 id="sheet-title">From the ISS</h2>
          </div>
          <button
            class="icon-button glass"
            type="button"
            aria-label="Close video"
            onClick={() => dialog.close()}
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 18 18">
              <path d="M3 3l12 12M15 3L3 15" />
            </svg>
          </button>
        </div>
        <Show when={content()}>
          {(current) => (
            <>
              <div class={['sheet-frame', { night: current().countdown !== null }]}>
                <span>{current().badge}</span>
              </div>
              <div class="sheet-side">
                <Show when={current().countdown}>
                  {(countdown) => (
                    <svg
                      class="countdown"
                      aria-hidden="true"
                      width="56"
                      height="56"
                      viewBox="0 0 56 56"
                    >
                      <circle cx="28" cy="28" r="24" />
                      <circle
                        class="share"
                        cx="28"
                        cy="28"
                        r="24"
                        pathLength="1"
                        stroke-dasharray={`${countdown().share} 1`}
                      />
                      <text x="28" y="32" text-anchor="middle">
                        {countdown().minutes}
                      </text>
                    </svg>
                  )}
                </Show>
                <p>{current().sentence}</p>
              </div>
            </>
          )}
        </Show>
        <p class="sheet-note">
          The ISS spends up to 36 minutes of every 92-minute orbit in Earth's shadow. Its camera sees
          very little then.
        </p>
        <a class="button glass" href="https://www.nasa.gov/live" target="_blank" rel="noreferrer">
          Open NASA live <span aria-hidden="true">↗</span>
        </a>
      </div>
    </dialog>
  )
}
