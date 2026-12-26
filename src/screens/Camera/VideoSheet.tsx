import { Show } from 'solid-js'
import { LeaveIcon } from '../../ui/LeaveIcon'
import { useVideoSheet, type VideoSheetProps } from './useVideoSheet'
import shared from '../../ui/shared.module.css'
import css from './VideoSheet.module.css'

export function VideoSheet(props: VideoSheetProps) {
  const sheet = useVideoSheet(props)
  return (
    <dialog
      class={[shared.glass, css.sheet]}
      aria-labelledby="sheet-title"
      ref={sheet.setDialog}
      onClose={sheet.closed}
      onClick={sheet.tap}
    >
      <div class={css.content}>
        <div
          class={css.grip}
          onPointerDown={sheet.grab}
          onPointerMove={sheet.drag}
          onPointerUp={sheet.release}
          onPointerCancel={sheet.release}
        >
          <div class={css.handle} />
          <div class={css.bar}>
            <div>
              <p class={css.label}>WHAT IT SEES</p>
              <h2 id="sheet-title">From the ISS</h2>
            </div>
            <button
              class={[shared.glass, shared.iconButton]}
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
              <div class={[css.frame, current().countdown && css.night]}>
                <Show
                  when={sheet.player()}
                  fallback={<span class={css.badge}>{current().badge}</span>}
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
              <div class={css.side}>
                <Show when={current().countdown}>
                  {(countdown) => (
                    <svg
                      class={css.countdown}
                      aria-hidden="true"
                      width="56"
                      height="56"
                      viewBox="0 0 56 56"
                    >
                      <circle cx="28" cy="28" r="24" />
                      <circle
                        class={shared.share}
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
        <p class={[shared.note, css.disclaimer]}>
          The ISS spends up to 36 minutes of every 92-minute orbit in Earth's shadow. Its camera sees
          very little then.
        </p>
        <a class={[shared.glass, shared.button, css.nasaLink]} href="https://www.nasa.gov/live" target="_blank" rel="noreferrer">
          Open NASA live
          <LeaveIcon />
        </a>
      </div>
    </dialog>
  )
}
