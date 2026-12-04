/// <reference types="vite/client" />

// SVG imports as URL strings
declare module '*.svg' {
  const src: string
  export default src
}
