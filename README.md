# Privilège Xangri-lá — site demo

Site imersivo (React + Three.js/R3F + GSAP + Lenis). Diretrizes de marca e do que evitar: ver `CLAUDE.md`.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # produção -> dist/
```

## O que tem
- Abertura rosa com o logo (iris que colapsa no oval) e contador.
- Hero com tipografia gigante, emblem 3D e partículas azul/rosa convergindo nele.
- **Agenda real da Semana de Réveillon 2027** em scroll horizontal (cards coloridos, tilt, skew por velocidade).
- Seção "A casa", ingressos com contagem regressiva, lista (cadastro), rodapé em colunas.

## Para trocar pelo conteúdo oficial (TODO cliente)
- `src/data/events.ts` — links de ingresso reais (`ticketUrl`); artes dos cards (hoje tipográficas).
- Fotos/vídeo do espaço e das noites: hero e agenda ganham muito com mídia real (a principal lição dos sites de referência).
- `src/components/Newsletter.tsx` — o envio é simulado; ligar a um serviço de e-mail/CRM.
- Textos de "A casa" são provisórios.
