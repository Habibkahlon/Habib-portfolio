import { useEffect } from 'react'
import { Contact } from './components/Contact'
import { Intro } from './components/Intro'
import { Offer } from './components/Offer'
import { SideIndex } from './components/SideIndex'
import { Skills } from './components/Skills'
import { Work } from './components/Work'
import { whenIdleAfterLoad } from './lib/idle'
import { initReveals } from './motion/reveals'
import { ThreeLayer } from './three/ThreeLayer'

function App() {
  useEffect(() => {
    let cancelled = false
    let cleanup = () => {}
    // Reveals are an enhancement: start once the page is loaded and idle.
    const cancelIdle = whenIdleAfterLoad(() => {
      void initReveals().then((dispose) => {
        if (cancelled) dispose()
        else cleanup = dispose
      })
    }, 1500)
    return () => {
      cancelled = true
      cancelIdle()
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
