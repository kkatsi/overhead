import { useApp } from './useApp' // forbidden
import { getTle } from '../device/tle' // forbidden
import { App } from './App' // forbidden
import { Show } from 'solid-js' // forbidden

export const used = [useApp, getTle, App, Show, document.title] // forbidden
