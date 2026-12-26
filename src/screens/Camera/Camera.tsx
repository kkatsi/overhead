import { Show } from 'solid-js'
import { Calibrate, Figure8 } from './Calibrate'
import { CameraNote, Card } from './Card'
import { Overlay } from './Overlay'
import { useCamera, type CameraProps } from './useCamera'
import { VideoSheet } from './VideoSheet'
import shared from '../../ui/shared.module.css'
import css from './Camera.module.css'

export function Camera(props: CameraProps) {
  const camera = useCamera(props)
  return (
    <div
      class={[
        css.camera,
        camera.day() && css.day,
        camera.drawn() && css.drawn,
        camera.lens.unusable() && css.lensless,
      ]}
      style={{ '--card-room': camera.barInset() }}
      ref={camera.setRoot}
    >
      {camera.video}
      <Show when={!camera.calibrating() && camera.lens.at()}>
        {(at) => (
          <div
            class={css.lens}
            aria-hidden="true"
            style={{ transform: `translate(${at().x}px, ${at().y}px) translate(-50%, -50%)` }}
          >
            {camera.lens.canvas}
          </div>
        )}
      </Show>
      <Overlay
        frame={camera.frame()}
        size={camera.size()}
        corner={camera.cardFit.corner()}
        calibrating={camera.calibrating()}
        withCallout={!props.debugTarget && camera.cardFit.fit().callout}
        day={camera.day()}
      />
      <Show when={camera.card()}>
        {(content) => (
          <Card content={content()} tight={camera.cardFit.fit().tight} ref={camera.cardFit.setBox}>
            <Show when={camera.cardFit.fit().cameraNote && content().cameraNote}>
              {(note) => <CameraNote text={note()} />}
            </Show>
          </Card>
        )}
      </Show>
      <Show when={camera.calibrating()}>
        <Calibrate
          tight={camera.cardFit.calibrateFit().tight}
          ref={camera.cardFit.setBox}
          onSkip={camera.skipHint}
        >
          <Show when={camera.cardFit.calibrateFit().figure}>
            <Figure8 />
          </Show>
        </Calibrate>
      </Show>
      <p class={css.spoken} role="status">{camera.spoken()}</p>
      <div class={css.statusBar}>
        <Show when={camera.status()} fallback={<span class={shared.wordmark}>OVERHEAD</span>}>
          {(status) => (
            <span class={[shared.glass, shared.chip, css.status]}>
              <Show when={status().mark}>
                {(mark) => (
                  <span class={status().accent && shared.accent} aria-hidden="true">
                    {mark()}{' '}
                  </span>
                )}
              </Show>
              {status().text}
            </span>
          )}
        </Show>
      </div>
      <button
        class={[shared.glass, shared.iconButton, css.close]}
        type="button"
        aria-label="Close"
        ref={camera.setCloseButton}
        onClick={() => props.onClose()}
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
          <path d="M3 3l12 12M15 3L3 15" />
        </svg>
      </button>
      <Show when={!camera.calibrating()}>
        <button
          class={[shared.glass, css.videoButton]}
          type="button"
          aria-label="Live video from the ISS"
          aria-haspopup="dialog"
          ref={camera.setVideoButton}
          onClick={camera.openSheet}
        >
          <span class={css.liveDot} />
          LIVE
        </button>
      </Show>
      <Show when={camera.sheetOpen()}>
        <VideoSheet satrec={props.satrec} clock={props.clock} onClose={camera.closeSheet} />
      </Show>
    </div>
  )
}
