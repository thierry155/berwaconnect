import { useEffect, useMemo, useState } from 'react'
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import Home from './pages/Home.jsx'

function App() {
  const [mode, setMode] = useState(() => localStorage.getItem('berwaconnect-theme') || 'light')
  const theme = useMemo(() => createTheme({
    palette: {
      mode,
      primary: { main: '#08764a' },
      background: mode === 'dark'
        ? { default: '#101816', paper: '#19241f' }
        : { default: '#f3f5f6', paper: '#ffffff' },
    },
  }), [mode])

  useEffect(() => {
    localStorage.setItem('berwaconnect-theme', mode)
    document.documentElement.dataset.theme = mode
  }, [mode])

  const toggleMode = () => setMode((current) => current === 'light' ? 'dark' : 'light')

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Home mode={mode} onToggleMode={toggleMode} />
    </ThemeProvider>
  )
}

export default App
