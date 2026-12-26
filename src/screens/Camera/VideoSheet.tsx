import { Show } from 'solid-js'
import { LeaveIcon } from '../../ui/LeaveIcon'
import { useVideoSheet, type VideoSheetProps } from './useVideoSheet'

export function VideoSheet(props: VideoSheetProps) {
  const sheet = useVideoSheet(props)
  return (
    <dialog
      class="sheet glass"
      aria-labelledby="sheet-title"
      ref={sheet.setDialog}
      onClose={sheet.closed}
      onClick={sheet.tap}
    >
      <div class="sheet-content">
        <div
          class="sheet-grip"
          onPointerDown={sheet.grab}
          onPointerMove={sheet.drag}
          onPointerUp={sheet.release}
          onPointerCancel={sheet.release}
        >
          <div class="sheet-handle" />
          <div class="sheet-bar">
            <div>
              <p class="sheet-label">WHAT IT SEES</p>
              <h2 id="sheet-title">From the ISS</h2>
            </div>
            <button
              class="icon-button glass"
              type="button"
              aria-label="Close video"
              onClick={sheet.close}
            >
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 18 18">
                <path d="M3 3l12 12M15 3L3 15" />
              </svg>
            </button>
          </div>
        </div>
        <Show when={sheet.content()}>
          {(current) => (
            <>
              <div class={['sheet-frame', { night: current().countdown !== null }]}>
                <Show
                  when={sheet.player()}
                  fallback={<span class="sheet-badge">{current().badge}</span>}
                >
                  {(url) => (
                    <iframe
                      src={url()}
                      title="Live video from the ISS, by NASA"
                      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                      referrerpolicy="strict-origin-when-cross-origin"
                    />
                  )}
                </Show>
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
          Open NASA live
          <LeaveIcon />
        </a>
      </div>
    </dialog>
  )
}
