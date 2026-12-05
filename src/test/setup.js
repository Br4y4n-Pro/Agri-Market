import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

for (const nombre of ['localStorage', 'sessionStorage']) {
  Object.defineProperty(globalThis, nombre, { value: globalThis.jsdom.window[nombre], configurable: true })
}

afterEach(() => {
  cleanup()
  localStorage.clear()
})
