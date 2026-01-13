import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { Home } from '@/pages/Home'
import { TextToVideo } from '@/pages/TextToVideo'
import { ImageToVideo } from '@/pages/ImageToVideo'
import { Storyboard } from '@/pages/Storyboard'
import { CharacterCameo } from '@/pages/CharacterCameo'
import { Remix } from '@/pages/Remix'
import { Characters } from '@/pages/Characters'
import './index.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="text-to-video" element={<TextToVideo />} />
          <Route path="image-to-video" element={<ImageToVideo />} />
          <Route path="storyboard" element={<Storyboard />} />
          <Route path="character-cameo" element={<CharacterCameo />} />
          <Route path="remix" element={<Remix />} />
          <Route path="characters" element={<Characters />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
