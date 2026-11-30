import { useState } from 'react'
import { Stage } from './three/Stage'
import { Preloader } from './components/Preloader'
import { Cursor } from './components/Cursor'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { Manifesto } from './components/Manifesto'
import { Events } from './components/Events'
import { Experience } from './components/Experience'
import { Tickets } from './components/Tickets'
import { Newsletter } from './components/Newsletter'
import { SideNav } from './components/SideNav'
import { Footer } from './components/Footer'
import { useSmoothScroll } from './lib/useSmoothScroll'

export default function App() {
  const [started, setStarted] = useState(false)
  useSmoothScroll(started)

  return (
    <>
      <Stage />
      <Cursor />
      <Preloader onDone={() => setStarted(true)} />
      <Nav />
      <SideNav />
      <main>
        <Hero started={started} />
        <Manifesto />
        <Events />
        <Experience />
        <Tickets />
        <Newsletter />
        <Footer />
      </main>
    </>
  )
}
