import { createRoot } from 'react-dom/client'
import '@fontsource/barlow/latin-400.css'
import '@fontsource/barlow/latin-500.css'
import '@fontsource/barlow/latin-600.css'
import './ui/style.css'
import { App } from './ui/App'
createRoot(document.getElementById('root')!).render(<App />)
