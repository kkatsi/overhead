import { Show } from 'solid-js'
import { Calibrate, Figure8 } from './Calibrate'
import { CameraNote, Card } from './Card'
import { Overlay } from './Overlay'
import { Pins } from './Pins'
import { StatusBar } from './StatusBar'
import { useCamera, type CameraProps } from './useCamera'
import { VideoSheet } from './VideoSheet'

export function Camera(props: CameraProps) {
  const camera = useCamera(props)
  return (
    <div
      class={['camera', { day: camera.day(), drawn: camera.drawn(), lensless: camera.lens.unusable() }]}
      style={{ '--card-room': camera.cardRoom() }}
      ref={camera.setRoot}
    >
      {camera.video}
      <Show when={camera.lens.at()}>
        {(at) => (
          <div
            class="lens"
            aria-hidden="true"
            style={{ transform: `translate(${at().x}px, ${at().y}px) translate(-50%, -50%)` }}
          >
            {camera.lens.canvas}
          </div>
        )}
      </Show>
      <Overlay overlay={camera.overlay} />
      <Pins overlay={camera.overlay} day={camera.day()} />
      <Show when={camera.card.content()}>
        {(content) => (
          <Card content={content()} tight={camera.card.fit().tight} ref={camera.card.setBox}>
            <Show when={camera.card.fit().cameraNote && content().cameraNote}>
              {(note) => <CameraNote text={note()} />}
            </Show>
          </Card>
        )}
      </Show>
      <Show when={camera.calibrate.shown()}>
        <Calibrate
          headline={camera.calibrate.words.headline}
          advice={camera.calibrate.words.advice}
          tight={camera.calibrate.fit().tight}
          ref={camera.card.setBox}
          onSkip={camera.calibrate.skip}
        >
          <Show when={camera.calibrate.fit().figure}>
            <Figure8 />
          </Show>
        </Calibrate>
      </Show>
      <p class="spoken" role="status">{camera.spoken()}</p>
      <StatusBar status={camera.status()} />
      <button
        class="close icon-button glass"
        type="button"
        aria-label="Close"
        ref={camera.close.setButton}
        onClick={camera.close.tap}
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
          <path d="M3 3l12 12M15 3L3 15" />
        </svg>
      </button>
      <Show when={!camera.calibrate.shown()}>
        <button
          class="video-button glass"
          type="button"
          aria-label="Live video from the ISS"
          aria-haspopup="dialog"
          ref={camera.sheet.setButton}
          onClick={camera.sheet.open}
        >
          <span class="live-dot" />
          LIVE
        </button>
      </Show>
      <Show when={camera.sheet.shown()}>
        <VideoSheet satrec={props.satrec} clock={props.clock} onClose={camera.sheet.close} />
      </Show>
    </div>
  )
}
