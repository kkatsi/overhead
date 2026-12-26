import { Show } from 'solid-js'

export function StatusBar(props: { status: { mark: string | null; text: string; accent: boolean } | null }) {
  return (
    <div class="status-bar">
      <Show when={props.status} fallback={<span class="wordmark">OVERHEAD</span>}>
        {(status) => (
          <span class="chip glass">
            <Show when={status().mark}>
              {(mark) => (
                <span class={{ accent: status().accent }} aria-hidden="true">
                  {mark()}{' '}
                </span>
              )}
            </Show>
            {status().text}
          </span>
        )}
      </Show>
    </div>
  )
}
