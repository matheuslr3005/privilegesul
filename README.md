# Privilège Xangri-lá — site demo

Site imersivo (React + Three.js/R3F + GSAP + Lenis). Diretrizes de marca e do que evitar: ver `CLAUDE.md`.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # produção -> dist/
```

## O que tem
- Abertura cinematográfica 3D: energia converge, o logo se monta, a câmera atravessa o oval e revela o hero (com "Pular").
- Hero com tipografia gigante, emblem 3D e partículas azul/rosa convergindo nele.
- **Agenda real da Semana de Réveillon 2027** em scroll horizontal (cards coloridos, tilt, skew por velocidade).
- Seção "A casa", ingressos com contagem regressiva, lista (cadastro), rodapé em colunas.

## Para trocar pelo conteúdo oficial (TODO cliente)
- `src/data/events.ts` — links de ingresso reais (`ticketUrl`); artes dos cards (hoje tipográficas).
- Fotos/vídeo do espaço e das noites: hero e agenda ganham muito com mídia real (a principal lição dos sites de referência).
- `src/components/Newsletter.tsx` — o envio é simulado; ligar a um serviço de e-mail/CRM.
- Textos de "A casa" são provisórios.

## Mídia (placeholders com licença livre — trocar pela oficial)
- `public/media/hero.mp4|webm`: vídeo de drone sobre multidão em festa — [Mixkit](https://mixkit.co/free-stock-video/) (licença Mixkit, uso comercial sem atribuição). Trocar por filmagem do Privilège.
- `public/media/xangri-la.jpg`: pôr do sol na praia de Xangri-lá — foto de Misael Betlinski, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Praia_de_xangri_la_-_17.jpg), CC BY-SA 4.0 (crédito exibido no site; manter ao reutilizar). **Não é foto da casa.**
