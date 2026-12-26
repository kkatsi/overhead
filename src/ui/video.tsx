import type { SatRec } from 'satellite.js'
import { createSignal, onSettled, Show } from 'solid-js'
import { nightSide } from '../domain/orbit/passes'
import { videoContent, type VideoContent } from './guidance'
import { LeaveIcon } from './icons'

const CLOSE_AFTER_PX = 120
/** A quick flick closes the sheet sooner. */
const FLICK_PX = 24
const FLICK_PX_PER_MS = 0.5

/** Written by scripts/live-video.mjs, because the id changes every few weeks. Null without a stream. */
async function loadStreamId(): Promise<string | null> {
  try {
    const url = `${import.meta.env.BASE_URL}live.json`
    const { videoId } = await (await fetch(url, { cache: 'no-cache' })).json()
    return /^[\w-]{11}$/.test(videoId) ? videoId : null
  } catch {
    return null
  }
}

function playerUrl(streamId: string): string {
  // Muted, because browsers refuse to start a video with sound on their own.
  return `https://www.youtube-nocookie.com/embed/${streamId}?autoplay=1&mute=1&playsinline=1&rel=0`
}

export function VideoSheet(props: { satrec: SatRec; clock: () => Date; onClose: () => void }) {
  let dialog!: HTMLDialogElement
  const [content, setContent] = createSignal<VideoContent | null>(null)
  const [streamId, setStreamId] = createSignal<string | null>(null)

  let grabbed: { y: number; time: number } | null = null

  function grab(event: PointerEvent & { currentTarget: HTMLElement; target: Element }) {
    if (event.target.closest('button')) return
    grabbed = { y: event.clientY, time: event.timeStamp }
    event.currentTarget.setPointerCapture(event.pointerId)
    dialog.classList.add('dragging')
  }

  function drag(event: PointerEvent) {
    if (grabbed) dialog.style.translate = `0 ${Math.max(0, event.clientY - grabbed.y)}px`
  }

  async function release(event: PointerEvent) {
    if (!grabbed) return
    const distance = event.clientY - grabbed.y
    const speed = distance / (event.timeStamp - grabbed.time)
    grabbed = null
    dialog.classList.remove('dragging')
    const closes =
      event.type === 'pointerup' &&
      (distance > CLOSE_AFTER_PX || (distance > FLICK_PX && speed > FLICK_PX_PER_MS))
    dialog.style.translate = closes ? '0 100%' : ''
    if (!closes) return
    await Promise.allSettled(dialog.getAnimations().map((slide) => slide.finished))
    dialog.close()
  }

  onSettled(() => {
    const update = () => {
      const now = props.clock()
      setContent(videoContent(nightSide(props.satrec, now), now))
    }
    update()
    dialog.showModal()
    loadStreamId().then(setStreamId)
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
        <div
          class="sheet-grip"
          onPointerDown={grab}
          onPointerMove={drag}
          onPointerUp={release}
          onPointerCancel={release}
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
              onClick={() => dialog.close()}
            >
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 18 18">
                <path d="M3 3l12 12M15 3L3 15" />
              </svg>
            </button>
          </div>
        </div>
        <Show when={content()}>
          {(current) => (
            <>
              <div class={['sheet-frame', { night: current().countdown !== null }]}>
                <Show
                  when={streamId()}
                  fallback={<span class="sheet-badge">{current().badge}</span>}
                >
                  {(id) => (
                    <iframe
                      src={playerUrl(id())}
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
