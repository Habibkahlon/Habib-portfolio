import { Contact } from './components/Contact'
import { Intro } from './components/Intro'
import { Offer } from './components/Offer'
import { SideIndex } from './components/SideIndex'
import { Skills } from './components/Skills'
import { Work } from './components/Work'

function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SideIndex />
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
