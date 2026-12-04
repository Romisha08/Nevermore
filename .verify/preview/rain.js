// Temporary preview: the same seeded layout as src/scenes/Opening/components/Rain.tsx,
// frozen at one frame (paused animation with a negative delay).
function seededRandom(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const random = seededRandom(0x5eed) // RAIN_SEED
const tilt = document.querySelector('.rain-tilt')
for (let i = 0; i < 48; i++) { // RAIN_DEFAULT_STREAKS
  const left = random() * 100
  const length = 40 + random() * 40
  const duration = 0.9 + random() * 0.7
  const delay = -random() * 1.6
  const opacity = 0.25 + random() * 0.2
  const streak = document.createElement('div')
  streak.className = 'streak'
  streak.style.left = `${left}%`
  streak.style.height = `${length}px`
  streak.style.opacity = String(opacity)
  streak.style.animationDuration = `${duration}s`
  streak.style.animationDelay = `${delay}s`
  tilt.appendChild(streak)
}
