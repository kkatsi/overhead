import { isServer } from '@solidjs/web'
import { twoline2satrec } from 'satellite.js'
import { createSignal } from 'solid-js'
import { getTle } from '../device/tle'
import { loadingText } from './app-text'

export const load = () => [isServer, twoline2satrec, createSignal, getTle, loadingText, import('../screens/Desktop/Desktop')]
