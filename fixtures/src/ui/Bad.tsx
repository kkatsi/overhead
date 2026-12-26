import { onSettled } from 'solid-js' // forbidden
import { createTrackedEffect } from 'solid-js' // forbidden
import { createReaction } from 'solid-js' // forbidden
import { createOptimistic } from 'solid-js' // forbidden
import { createOptimisticStore } from 'solid-js' // forbidden
import { createProjection } from 'solid-js' // forbidden
import { createDeferred } from 'solid-js' // forbidden
import { memo } from '@solidjs/web' // forbidden
import qrcode from 'qrcode-generator' // forbidden
import { formatDistance } from './format' // forbidden
import { useStart } from '../screens/Start/useStart' // forbidden
import { Start } from '../screens/Start/Start' // forbidden

export const used = [createTrackedEffect, createReaction, createOptimistic, createOptimisticStore, createProjection, createDeferred, memo, onSettled, qrcode, formatDistance, useStart, Start]
export const Bad = () => <p>{document.title}</p> // forbidden
