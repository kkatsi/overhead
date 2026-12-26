import { statusOf } from '../status'
import { useLens } from '../useLens'

export const useGood = () => [statusOf, useLens]
