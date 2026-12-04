import { HOME_CAMERA } from '@ui/ParallaxStage'
import type { Camera } from '@ui/ParallaxStage'

/** The camera starts slightly in and settles on arrival (design §8). */
export const ARRIVAL_CAMERA: Camera = { ...HOME_CAMERA, zoom: 1.06 }
export const SETTLE_MS = 1600
export const FOCUS_MS = 700
