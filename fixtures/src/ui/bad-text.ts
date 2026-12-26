import { Show } from 'solid-js' // forbidden
import { getTle } from '../device/tle' // forbidden
import { useFocusOnShow } from './useFocusOnShow' // forbidden
import { NextPass } from './NextPass' // forbidden
import { startText } from '../screens/Start/start-text' // forbidden
import type { App } from '../app/App' // forbidden

export const used: [unknown, App | null] = [[Show, getTle, useFocusOnShow, NextPass, startText], null]
export const locale = navigator.language // forbidden
