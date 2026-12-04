import { createContext, useContext } from 'react'

export const ConsoleContext = createContext(null)

export function useConsole() {
  const ctx = useContext(ConsoleContext)
  if (!ctx) {
    throw new Error('useConsole must be used inside ConsoleProvider')
  }
  return ctx
}
