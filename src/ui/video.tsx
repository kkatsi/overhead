import type { SatRec } from 'satellite.js'
import { createSignal, flush, onSettled, Show } from 'solid-js'
import { nightSide } from '../orbit/passes'
import { videoContent, type VideoContent } from './guidance'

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
  // Muted, because a phone refuses to start a video with sound on its own.
  return `https://www.youtube-nocookie.com/embed/${streamId}?autoplay=1&mute=1&playsinline=1&rel=0`
}

export function VideoSheet(props: { satrec: SatRec; clock: () => Date; onClose: () => void }) {
  let dialog!: HTMLDialogElement
  let player: HTMLIFrameElement | undefined
  const [content, setContent] = createSignal<VideoContent | null>(null)
  const [streamId, setStreamId] = createSignal<string | null>(null)
  const [playing, setPlaying] = createSignal(false)

  function play() {
    setPlaying(true)
    flush()
    player?.focus()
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
                <Show
                  when={playing() && streamId()}
                  fallback={
                    <>
                      <span class="sheet-badge">{current().badge}</span>
                      <Show when={streamId()}>
                        <button class="play button" type="button" onClick={play}>
                          <PlayIcon />
                          Play NASA live
                        </button>
                      </Show>
                    </>
                  }
                >
                  {(id) => (
                    <iframe
                      src={playerUrl(id())}
                      title="Live video from the ISS, by NASA"
                      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                      referrerpolicy="strict-origin-when-cross-origin"
                      ref={player}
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
          Open NASA live <span aria-hidden="true">↗</span>
        </a>
      </div>
    </dialog>
  )
}

export function PlayIcon() {
  return (
    <svg class="play-icon" aria-hidden="true" width="10" height="12" viewBox="0 0 10 12">
      <path d="M1 1l8 5-8 5z" />
    </svg>
  )
}
