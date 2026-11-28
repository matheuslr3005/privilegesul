import { createRoot } from 'react-dom/client'
import '@fontsource-variable/unbounded'
import '@fontsource-variable/manrope'
import '@fontsource/unbounded/800.css' // static cut: clean outlines for stroked text
import './styles.css'
import App from './App'

createRoot(document.getElementById('root')!).render(<App />)
