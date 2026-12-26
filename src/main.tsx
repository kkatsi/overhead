import '@fontsource/unbounded/300.css'
import '@fontsource/unbounded/400.css'
import '@fontsource/unbounded/500.css'
import { render } from '@solidjs/web'
import { App } from './app/App'
import './ui/tokens.css'
import './ui/global.css'

render(() => <App />, document.querySelector('main')!)

if (import.meta.env.PROD) {
  // Without it, the app only needs a connection to open.
  navigator.serviceWorker?.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {})
}
