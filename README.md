# Privilège Xangri-lá — site demo

Site imersivo (React + Three.js/R3F + GSAP + Lenis) para o Privilège Xangri-lá.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # produção -> dist/
```

## O que tem
- Direção premium (ver `CLAUDE.md`): tipografia serifada, paleta marinho/marfim, motion lento.
- Cena 3D discreta (R3F): emblema oval+P polido que acompanha o scroll, fundo em seda azul, bloom/grain sutis.
- Agenda editorial com preview flutuante, seção "A casa" em passos, ingressos com contagem regressiva, rodapé com wordmark.

## Para trocar pelo conteúdo oficial (TODO cliente)
- `src/data/events.ts` — eventos, datas, `ticketUrl` reais e `NEXT_EVENT_ISO`.
- `src/components/EventCard.tsx` — `.poster__art` é uma arte tipográfica; trocar por posters/fotos oficiais.
- Números da seção "manifesto" (`Manifesto.tsx`) e textos da "experiência" são provisórios.
- Fonte do logotipo é aproximada (Unbounded); trocar pelo arquivo oficial, e o emblema 3D (`src/three/Emblem.tsx`) pode virar um GLB do logo vetorial.
