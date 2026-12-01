import { Hero } from '../components/Hero'
import { Marquee } from '../components/Marquee'
import { Manifesto } from '../components/Manifesto'
import { Events } from '../components/Events'
import { Casa } from '../components/Casa'
import { Tickets } from '../components/Tickets'
import { BirthdayTeaser } from '../components/BirthdayTeaser'
import { Newsletter } from '../components/Newsletter'
import { Local } from '../components/Local'
import { Rede } from '../components/Rede'
import { Footer } from '../components/Footer'
import { FEATURES } from '../lib/features'

export default function Home() {
  return (
    <>
      <Hero />
      {FEATURES.marquee && <Marquee />}
      <Manifesto />
      <Events />
      <Casa />
      <Tickets />
      <BirthdayTeaser />
      <Newsletter />
      <Local />
      <Rede />
      <Footer />
    </>
  )
}
