import { createMemo } from 'solid-js' // forbidden
import { render } from '@solidjs/web' // forbidden
import { getTle } from '../device/tle' // forbidden
import { formatDistance } from '../ui/format' // forbidden
import { startIntro } from '../screens/Start/start-text' // forbidden
import { startState } from '../app/start-state' // forbidden

export const used = [createMemo, render, getTle, formatDistance, startIntro, startState]
