import { useEffect } from 'react'
import { Contact } from './components/Contact'
import { Intro } from './components/Intro'
import { Offer } from './components/Offer'
import { SideIndex } from './components/SideIndex'
import { Skills } from './components/Skills'
import { Work } from './components/Work'
import { initReveals } from './motion/reveals'
import { ThreeLayer } from './three/ThreeLayer'

function App() {
  useEffect(() => {
    let cancelled = false
    let cleanup = () => {}
    initReveals().then((dispose) => {
      if (cancelled) dispose()
      else cleanup = dispose
    })
    return () => {
      cancelled = true
      cleanup()
    }
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SideIndex />
      <ThreeLayer />
      <main id="main" className="page">
        <Intro />
        <Work />
        <Skills />
        <Offer />
        <Contact />
      </main>
    </>
  )
}

export default App
