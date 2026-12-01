# Privilège Sul — site

Next.js (App Router) + React Three Fiber + GSAP + Lenis. Diretrizes de marca: `CLAUDE.md`. Direção de arte: `docs/direcao-de-arte.html`. **O que é provisório e o que pedir ao cliente: `PLACEHOLDERS.md`.**

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## v5 em resumo
- **Hero**: pista de show desenhada por shader (feixes, laser, haze, multidão, pulso em 124 BPM e strobe controlado). Sem foto, sem logo 3D cromado, sem partículas.
- **Marquee** de artistas ligada à velocidade e à direção do scroll, com miniatura no hover.
- **Agenda**: cards com rodapé no hover, cor ambiente da página acompanha o card ativo, arrastar com inércia.
- **A Casa**: tour 3D em 6 paradas (entrada, pista e palco, VIP e sidestage, camarotes, praça e área externa, vista aérea) com pins clicáveis que levam à seção de ingressos. Fallback em imagens para reduced motion, aparelho fraco ou sem WebGL (`?casa=static`).
- **Ingressos** por noite e por setor, **aniversários** em 2 passos, **lista** validada, **mapa** (MapLibre) com rotas e links para Google Maps/Waze/Uber, **Rede Privilège** em mapa SVG e rodapé com a palavra se montando.

## Rotas
| Rota | O que é |
| --- | --- |
| `/` | Home: hero Hora Dourada, faixa de artistas, manifesto, agenda (setas), A casa, ingressos, aniversários, lista, rodapé |
| `/agenda` | Todas as noites |
| `/agenda/[slug]` | Página de evento: SEO próprio, `og:image` gerada, JSON-LD `Event`, barra de ingresso fixa no celular |
| `/aniversarios` | Formulário curto que abre o WhatsApp com a mensagem pronta |

## Configuração (variáveis de ambiente)
- `NEXT_PUBLIC_WHATSAPP`: número com DDI e DDD, só dígitos (ex.: `5551999999999`). Sem ele o link abre o WhatsApp para escolher o contato.
- `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID`: ligam GA4 e Pixel. Eventos em `src/lib/analytics.ts`.
- `NEXT_PUBLIC_SITE_URL`: domínio final (padrão `https://privilegesul.com.br`), usado em `og:image`, sitemap e JSON-LD.

## Conteúdo
- Agenda: `src/content/agenda.ts` (lida por `src/lib/content.ts`). Preencher `ticketUrl` de cada noite: enquanto for `'#'`, o botão de ingresso abre o WhatsApp com a mensagem do evento.
- Para ligar ao **Sanity**: criar projeto, modelar `evento` (ver `docs/direcao-de-arte.html`, seção "Modelo de conteúdo") e trocar o corpo das 3 funções de `src/lib/content.ts` por consultas GROQ. As páginas não mudam. Exige conta Sanity do cliente, por isso ainda não está ligado.

## Flags (`src/lib/features.ts`)
`marquee`, `light`, `sound` (loop opcional, desligado por padrão), `heroVideo` (desligado; o hero é gerado em código).

## Acessibilidade e movimento
`prefers-reduced-motion`: sem strobe, sem laser animado, tour 3D vira galeria de imagens. O strobe nunca passa de 3 flashes por segundo. O som só toca depois de um clique.

## Mídia
Nenhuma foto de banco de imagem aparece no site. `public/media/hero.*` é um vídeo livre de drone, hoje desligado. Veja `PLACEHOLDERS.md`.
