import { ScrollProvider } from '../core/scroll/ScrollProvider'
import { StoryPage } from './StoryPage'

export default function App() {
  return <ScrollProvider><StoryPage /></ScrollProvider>
}
