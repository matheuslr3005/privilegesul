# Privilège Sul — site

Next.js (App Router) + React Three Fiber + GSAP + Lenis. Diretrizes de marca, o que evitar e a direção de arte: `CLAUDE.md` e `docs/direcao-de-arte.html`.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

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
- Agenda: `src/data/events.ts` (lida por `src/lib/content.ts`). Preencher `ticketUrl` de cada noite: enquanto for `'#'`, o botão de ingresso abre o WhatsApp com a mensagem do evento.
- Para ligar ao **Sanity**: criar projeto, modelar `evento` (ver `docs/direcao-de-arte.html`, seção "Modelo de conteúdo") e trocar o corpo das 3 funções de `src/lib/content.ts` por consultas GROQ. As páginas não mudam. Exige conta Sanity do cliente, por isso ainda não está ligado.

## Versões contidas (ligar/desligar em `src/lib/features.ts`)
`marquee` (só anda com o scroll), `light` (um traço rosa fino sobre a agenda), `sound` (loop opcional, desligado por padrão).

## Mídia (placeholders com licença livre; trocar pela oficial)
- `public/media/hero.mp4|webm`: drone sobre multidão, [Mixkit](https://mixkit.co/free-stock-video/) (uso comercial, sem atribuição).
- `public/media/xangri-la.jpg`: pôr do sol na praia de Xangri-lá, foto de Misael Betlinski, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Praia_de_xangri_la_-_17.jpg), CC BY-SA 4.0 (crédito exibido no site). Não é foto da casa.

## Pendências do cliente
Links de ingresso, WhatsApp, fotos/vídeos oficiais, logo vetorial, setores e regras da casa (idade, dress code), textos de "A casa" (provisórios).
