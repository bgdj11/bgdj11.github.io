import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource-variable/sora'
import '@fontsource-variable/dm-sans'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-ext-500.css'
import { App } from './App'
import './styles/tokens.css'
import './styles/global.css'
import './styles/scenes.css'
import './styles/layout-density.css'
import './styles/desktop.css'
import './styles/hobbies.css'
import './styles/project-studies.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
)
