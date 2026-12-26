import { useStart, type StartProps } from './useStart'

export function Start(props: StartProps) {
  const start = useStart(props)
  return (
    <div class={['start', { day: start.day() }]}>
      <div class="start-bar">
        <span>OVERHEAD</span>
        <span id="clock">{start.clock()}</span>
      </div>
      <div class="start-orbit">
        <svg aria-hidden="true" width="20" height="20" viewBox="-10 -10 20 20">
          <path d="M -1262 2448 Q 58 -2282 1378 2063" />
          <circle class="ring" r="10" />
          <circle class="dot" r="3" />
        </svg>
      </div>
      <div class="start-text">
        <h1>
          <span id="headline">{start.headline()}</span> <span id="find-it">Find it.</span>
        </h1>
        <p id="intro">{start.intro()}</p>
        <button class="button" type="button" ref={start.setButton} onClick={start.find}>
          Find the ISS
        </button>
        <p>
          Uses camera, location and motion.
          <br />
          Your location never leaves this phone.
        </p>
      </div>
    </div>
  )
}
