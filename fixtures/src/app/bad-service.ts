import { twoline2satrec } from 'satellite.js' // forbidden
import { getTle } from '../device/tle' // forbidden
import { loadingText } from './app-text' // forbidden
import { useApp } from './useApp' // forbidden
import { Start } from '../screens/Start/Start' // forbidden

export const used = [twoline2satrec, getTle, loadingText, useApp, Start]
export const clock = setInterval(() => {}, 1000) // forbidden
