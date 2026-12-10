import { CssBaseline, ThemeProvider } from '@mui/material'
import type { PropsWithChildren } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { theme } from '@/theme'
import BreakpointChip from './BreakpointChip'

const SHOW_BREAKPOINT_CHIP = false

export default function AppProviders({ children }: PropsWithChildren) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {/* Kept for breakpoint reviews: set SHOW_BREAKPOINT_CHIP to true to show it. */}
      {SHOW_BREAKPOINT_CHIP && <BreakpointChip />}
      <BrowserRouter basename={import.meta.env.BASE_URL}>{children}</BrowserRouter>
    </ThemeProvider>
  )
}
