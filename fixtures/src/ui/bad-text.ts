import { Show } from 'solid-js' // forbidden
import { getTle } from '../device/tle' // forbidden
import { useFocusOnShow } from './useFocusOnShow' // forbidden
import { NextPass } from './NextPass' // forbidden
import { startText } from '../screens/Start/start-text' // forbidden
import { startState } from '../app/start-state' // forbidden

export const used = [Show, getTle, useFocusOnShow, NextPass, startText, startState]
export const locale = navigator.language // forbidden
