# Privilège Xangri-lá — diretrizes do projeto

Privilège **Sul** (nome oficial no site; Xangri-lá, RS): **jovem, premium e cheia de energia**. Meta: um site de nível Ushuaïa / Bootshaus
(referências de layout e estrutura), com muito motion e 3D — mas com a **cara da marca Privilège**.

## Marca
- Cor da marca: **rosa `#e5017e`** (valor do site oficial; já aplicado) (logo oficial: oval branco com "P" rosa) sobre azul-noite profundo `#05070f`. Direção de arte completa em `docs/direcao-de-arte.html`.
- Logo: oval branco com P rosa (perfil do Instagram), recriado em SVG em `Logo.tsx` até chegar o vetor oficial. Não existe mais emblema 3D cromado.
- Tipografia: Barlow Condensed 900 em caixa alta para títulos grandes; Manrope para texto; Unbounded só no wordmark.
- Conteúdo real: agenda "Semana de Réveillon 2027" em `src/content/agenda.ts` (Livinho 26/12, Panda 27/12, Artbat 28/12,
  Rayo Festival 29/12, Reabertura Tropical 30/12, Réveillon 31/12, Orochi 02/01). Endereço: Estrada do Mar (RS 389), Xangri-lá.

## Referências de layout
- Ushuaïa Ibiza e Bootshaus: nav mínima (botão redondo de menu + logo central + botão de ingressos), hero de impacto,
  cards de evento coloridos com bloco de data grande, indicador de seção lateral, lista/newsletter, rodapé em colunas.
- Aproveitar estrutura e ritmo; **não copiar** identidade (vermelho, fontes, textos).

## Mídia
- Hero: cena de show gerada por shader em `Background.tsx` (feixes, laser, haze, multidão, pulso 124 BPM). **Sem foto de fundo, sem logo 3D cromado, sem partículas.** Vídeo de fundo é opcional (`heroVideo`, desligado).
- Nada de crédito de banco de imagem na tela. Tudo que é provisório está em `PLACEHOLDERS.md`; pedir os oficiais ao cliente.

## Movimento e 3D (v5)
- Luz de palco **é** a linguagem visual agora (autorizado pelo cliente na v5): feixes, laser, haze e strobe **controlado** (máx. 3 flashes por segundo, desligado com `prefers-reduced-motion`). Continua proibido: bola de espelhos, glitter, strobe sem controle.
- Abertura: luzes acendendo (SVG do logo se desenha, 3 flashes, rampa de luz), botão "Pular", versão rápida em visitas seguintes, respeita reduced motion.
- Marquee de artistas **é permitida**, mas ligada ao scroll (velocidade e direção).
- "A Casa": tour 3D em canvas próprio (`CasaScene.tsx`), 6 paradas, pins em DOM projetados por frame (não usar `Html` do drei: quebra o unmount no React 19). Fallback em imagens `public/placeholder/casa/`.
- Mapa: MapLibre com estilo OpenFreeMap recolorido; o worker fica em `public/vendor/` (`setWorkerUrl`).
- Som: loop opcional, **desligado por padrão**, só toca após clique em "Som". Nunca autoplay.

## NÃO fazer (a menos que o cliente peça explicitamente)
- Som ligado automaticamente. Strobe fora do limite acima.
- Texto contornado (stroke) em fonte variável.
- Inventar números, serviços ou fatos; marcar como provisório (A CONFIRMAR) e listar em `PLACEHOLDERS.md`.
- Fotos/vídeos falsos ou de banco de imagem com crédito na tela.

## Narrativa
O scroll é uma noite: pista acendendo (hero) → faixa de artistas → manifesto → agenda → a casa → ingressos → aniversários → lista → local → rede → rodapé. Hero: "O melhor verão das nossas vidas"; "Onde as energias se encontram" é o manifesto.

## Stack
Next.js (App Router, estático) + React + TypeScript, Three.js via R3F, GSAP (ScrollTrigger/SplitText), Lenis.
O estado de scroll/ponteiro compartilhado com o WebGL fica em `src/lib/store.ts`. O palco 3D vive no `Shell` (layout) e persiste entre rotas; a abertura cinematográfica só roda na home, 1x por sessão.
Conteúdo: `src/content/*` (agenda, casa, site, rede, rotas) via `src/lib/content.ts` (trocar por Sanity sem mexer nas páginas). Páginas: `/`, `/agenda`, `/agenda/[slug]` (com og:image e JSON-LD), `/aniversarios`. Seções da home: #top #manifesto #agenda #casa #ingressos #aniversarios #lista #local.
Variáveis de ambiente: `NEXT_PUBLIC_WHATSAPP`, `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_SITE_URL`.
