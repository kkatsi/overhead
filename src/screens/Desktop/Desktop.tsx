import { For, Show } from 'solid-js'
import { LeaveIcon } from '../../ui/LeaveIcon'
import { NextPass } from '../../ui/NextPass'
import { useDesktop, type DesktopProps } from './useDesktop'
import shared from '../../ui/shared.module.css'
import css from './Desktop.module.css'

export function Desktop(props: DesktopProps) {
  const desktop = useDesktop(props)
  return (
    <div class={css.desktop}>
      <svg
        class={css.orbit}
        aria-hidden="true"
        viewBox="0 0 1280 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <ellipse cx="900" cy="420" rx="520" ry="210" transform="rotate(-14 900 420)" />
        <circle class={css.dot} cx="863" cy="643" r="4" />
        <circle class={css.ring} cx="863" cy="643" r="14" />
      </svg>
      <div class={css.page}>
        <div class={css.bar}>
          <span class={shared.wordmark}>OVERHEAD</span>
          <a href="https://github.com/kkatsi/overhead">
            Source on GitHub
            <LeaveIcon />
          </a>
        </div>
        <div class={css.columns}>
          <div class={css.readout}>
            <h1 tabindex="-1" ref={desktop.setHeadline}>
              {desktop.content().headline}
            </h1>
            <Show when={desktop.content().readouts.length}>
              <dl class={[shared.readouts, css.readouts]}>
                <For each={desktop.content().readouts} keyed={false}>
                  {(readout) => (
                    <div>
                      <dt>{readout().label}</dt>
                      <dd>{readout().value}</dd>
                    </div>
                  )}
                </For>
              </dl>
            </Show>
            <Show when={desktop.content().next}>{(next) => <NextPass next={next()} size="large" />}</Show>
            <Show when={desktop.content().note}>{(note) => <p class={shared.note}>{note()}</p>}</Show>
          </div>
          <div class={[shared.glass, css.scan]}>
            <QrCode {...desktop.qr} />
            <p class={css.title}>Scan to find it in your sky.</p>
            <p>Needs a phone's camera and compass. Your location never leaves your device.</p>
            <p class={css.site}>kkatsi.github.io/overhead</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function QrCode(props: { path: string; viewBox: string }) {
  return (
    <svg
      class={css.qr}
      role="img"
      aria-label="QR code linking to kkatsi.github.io/overhead"
      width="180"
      height="180"
      viewBox={props.viewBox}
    >
      <path d={props.path} />
    </svg>
  )
}
