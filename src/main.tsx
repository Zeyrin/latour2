import { ViteReactSSG } from 'vite-react-ssg'
import './index.css'
import './mobile.css'
import './conversion.css'
import './lisibilite.css'
import { routes } from './routes'

export const createRoot = ViteReactSSG({ routes })
