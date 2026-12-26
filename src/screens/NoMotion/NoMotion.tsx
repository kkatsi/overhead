import { Show } from 'solid-js'
import { Headline } from '../../ui/Headline'
import { NextPass } from '../../ui/NextPass'
import { Screen } from '../../ui/Screen'
import { Diagram } from './Diagram'
import { useNoMotion, type NoMotionProps } from './useNoMotion'

export function NoMotion(props: NoMotionProps) {
  const noMotion = useNoMotion(props)
  return (
    <Screen chip="NO MOTION · DIRECTIONS ONLY">
      <Show when={noMotion.now()}>
        {(current) => (
          <div class="directions">
            <Headline>{current().headline}</Headline>
            <Diagram {...current().diagram} />
            <dl class="readouts" style={{ '--columns': 2 }}>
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
      <div class="screen-text">
        <p>If nothing happens, close this tab, open the page again and choose Allow.</p>
        <button class="button glass" type="button" onClick={noMotion.retry}>
          Allow motion for the arrow
        </button>
      </div>
    </Screen>
  )
}
