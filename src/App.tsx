import { RouterProvider } from 'react-router-dom'

import { router } from '@core/routing/routes'
import { AudioControls } from '@ui/AudioControls'

export function App() {
  return (
    <>
      <RouterProvider router={router} />
      <AudioControls />
    </>
  )
}
