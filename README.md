# Privilège Xangri-lá — site demo

Site imersivo (React + Three.js/R3F + GSAP + Lenis) para o Privilège Xangri-lá.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # produção -> dist/
```

## O que tem
- **Preloader** com emblema desenhado em SVG + "Entrar com som / sem som" (gesto necessário para o áudio).
- **Cena 3D fixa** (R3F): emblema oval+P em 3D, feixes de laser volumétricos, poeira de luz, **bola de espelhos** com ~1.2k espelhos instanciados, bloom + aberração cromática + grain. O fundo/paleta muda por seção (azul → vermelho → violeta).
- **Scroll**: Lenis + GSAP ScrollTrigger; a cena 3D lê o scroll via `src/lib/store.ts` (sem re-render do React).
- **Agenda** em scroll horizontal com cards 3D (tilt + glare), **bola de espelhos arrastável**, contagem regressiva, botão magnético, cursor custom, marquee reativo à velocidade do scroll.
- **Som procedural** (Web Audio, sem assets): o beat faz a cena pulsar (bloom, feixes, glow).

## Para trocar pelo conteúdo oficial (TODO cliente)
- `src/data/events.ts` — eventos, datas, `ticketUrl` reais e `NEXT_EVENT_ISO`.
- `src/components/EventCard.tsx` — `.poster__art` é uma arte tipográfica; trocar por posters/fotos oficiais.
- Números da seção "manifesto" (`Manifesto.tsx`) e textos da "experiência" são provisórios.
- Fonte do logotipo é aproximada (Unbounded); trocar pelo arquivo oficial, e o emblema 3D (`src/three/Emblem.tsx`) pode virar um GLB do logo vetorial.
