import { createMemo } from 'solid-js' // forbidden
import { render } from '@solidjs/web' // forbidden
import { startState } from './start-state' // forbidden
import { useStart } from '../screens/Start/useStart' // forbidden

export const used = [createMemo, render, startState, useStart]
export const Bad = () => <p>{document.title}</p> // forbidden
