# Privilège Xangri-lá — diretrizes do projeto

Privilège **Sul** (nome oficial no site; Xangri-lá, RS): **jovem, premium e cheia de energia**. Meta: um site de nível Ushuaïa / Bootshaus
(referências de layout e estrutura), com muito motion e 3D — mas com a **cara da marca Privilège**.

## Marca
- Cor da marca: **rosa `#e5017e`** (valor do site oficial; já aplicado) (logo oficial: oval branco com "P" rosa) sobre azul-noite profundo `#05070f`. Direção de arte completa em `docs/direcao-de-arte.html`.
- Logo oficial: oval branco com P rosa (perfil do Instagram); em 3D é o emblema com aro cromado, face gravada e P rosa.
- Tipografia: Barlow Condensed 900 em caixa alta para títulos grandes; Manrope para texto; Unbounded só no wordmark.
- Conteúdo real: agenda "Semana de Réveillon 2027" em `src/data/events.ts` (Livinho 26/12, Panda 27/12, Artbat 28/12,
  Rayo Festival 29/12, Reabertura Tropical 30/12, Réveillon 31/12, Orochi 02/01). Endereço: Estrada do Mar (RS 389), Xangri-lá.

## Referências de layout
- Ushuaïa Ibiza e Bootshaus: nav mínima (botão redondo de menu + logo central + botão de ingressos), hero de impacto,
  cards de evento coloridos com bloco de data grande, indicador de seção lateral, lista/newsletter, rodapé em colunas.
- Aproveitar estrutura e ritmo; **não copiar** identidade (vermelho, fontes, textos).

## Mídia
- Hero com vídeo de fundo (drone sobre multidão) e seção "A casa" com foto de Xangri-lá, ambos desenhados dentro do canvas 3D (`Background.tsx`).
- Agenda navegada por setas (sem scroll horizontal preso à rolagem). Título do hero é moderado para não cobrir o vídeo.
- Substituir por fotos/vídeos oficiais assim que o cliente enviar.

## Movimento e 3D (o que já funciona e deve continuar)
- Abertura cinematográfica dentro do canvas 3D (`Preloader.tsx` + `store.cine/asm/k/mask`): partículas convergem no escuro,
  o emblema se monta (P se desenha), ignição de luz, e a câmera atravessa o oval que vira portal para o vídeo do hero.
  Tem botão "Pular", versão rápida para quem já viu (sessionStorage) e respeita prefers-reduced-motion.
  Em dev, abrir `/#cine` pausa a abertura e `window.__cine.time(t)` percorre a timeline.
- Hero com texto gigante em máscara; agenda em scroll horizontal com cards
  que inclinam e acompanham a velocidade do scroll; magnetic buttons; cursor customizado.
- 3D: emblem oval + P rosa polido, com fluxos de partículas azul/rosa convergindo ("onde as energias se encontram").

## Versões contidas aprovadas para teste (ver `src/lib/features.ts`, cada uma liga/desliga)
- Faixa de artistas: **só se move com o scroll** (nunca sozinha), conteúdo = line-up real.
- Luz: **um** traço fino rosa que varre a agenda uma vez. Sem piscar, sem strobe.
- Som: loop opcional, **desligado por padrão**, só toca após clique no botão do menu; nunca "entrar com som/sem som" na abertura.

## NÃO fazer (a menos que o cliente peça explicitamente)
- Nada com cara de discoteca anos 70: bola de espelhos, feixes/canhões de luz, laser, strobe, glitter.
- Faixa/marquee rodando sozinha na horizontal, ou com texto genérico.
- Som ligado automaticamente.
- Sem texto contornado (stroke) em fonte variável.
- Não inventar números, serviços ou fatos; marcar como provisório (TODO cliente). Sem fotos/vídeos falsos: pedir os oficiais.

## Narrativa (rota Hora Dourada)
O scroll é uma noite: pôr do sol (foto, tons âmbar/coral) → vídeo de pista → rosa → "A casa" (mar de novo) → ingressos. Hero: "O melhor verão das nossas vidas"; "Onde as energias se encontram" é o manifesto.

## Stack
Next.js (App Router, estático) + React + TypeScript, Three.js via R3F, GSAP (ScrollTrigger/SplitText), Lenis.
O estado de scroll/ponteiro compartilhado com o WebGL fica em `src/lib/store.ts`. O palco 3D vive no `Shell` (layout) e persiste entre rotas; a abertura cinematográfica só roda na home, 1x por sessão.
Conteúdo: `src/data/events.ts` via `src/lib/content.ts` (trocar por Sanity sem mexer nas páginas). Páginas: `/`, `/agenda`, `/agenda/[slug]` (com og:image e JSON-LD), `/aniversarios`.
Variáveis de ambiente: `NEXT_PUBLIC_WHATSAPP`, `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_SITE_URL`.
