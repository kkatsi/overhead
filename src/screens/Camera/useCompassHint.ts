import { createSignal, flush } from 'solid-js'
import { createCalibrateHint } from '../../domain/calibrate'

/** Asks for a calibration while the compass is poor. `onFocusLost` runs when the change took away the focused button. */
export function useCompassHint(onFocusLost: () => void) {
  const hint = createCalibrateHint()
  const [due, setDue] = createSignal(false)

  function show(next: boolean) {
    if (next === due()) return
    const focused = document.activeElement
    setDue(next)
    flush()
    if (!focused?.isConnected) onFocusLost()
  }

  return {
    due,
    /** Call every frame, `time` in ms. */
    update: (showCalibrate: boolean, time: number) => show(hint.update(showCalibrate, time)),
    skip() {
      hint.skip()
      show(false)
    },
  }
}
