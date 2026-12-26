import { Show } from 'solid-js'
import { Headline } from '../../ui/Headline'
import { NextPass } from '../../ui/NextPass'
import { Screen } from '../../ui/Screen'
import { Diagram } from './Diagram'
import { useNoMotion, type NoMotionProps } from './useNoMotion'
import screen from '../../ui/Screen.module.css'
import shared from '../../ui/shared.module.css'
import css from './NoMotion.module.css'

export function NoMotion(props: NoMotionProps) {
  const now = useNoMotion(props)
  return (
    <Screen chip="NO MOTION · DIRECTIONS ONLY">
      <Show when={now()}>
        {(current) => (
          <div class={css.directions}>
            <Headline>{current().headline}</Headline>
            <Diagram {...current().diagram} />
            <dl class={[shared.readouts, css.readouts]} style={{ '--columns': 2 }}>
              <div>
                <dt>DIRECTION</dt>
                <dd>{current().direction}</dd>
              </div>
              <div>
                <dt>ANGLE</dt>
                <dd>{current().angle}</dd>
              </div>
            </dl>
            <Show when={current().next}>{(next) => <NextPass next={next()} />}</Show>
            <Show when={current().note}>{(note) => <p>{note()}</p>}</Show>
          </div>
        )}
      </Show>
      <div class={screen.text}>
        <p>If nothing happens, close this tab, open the page again and choose Allow.</p>
        <button class={[shared.glass, shared.button, css.retry]} type="button" onClick={() => props.onRetry()}>
          Allow motion for the arrow
        </button>
      </div>
    </Screen>
  )
}
