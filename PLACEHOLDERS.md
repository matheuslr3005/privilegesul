# PLACEHOLDERS — o que é provisório e como trocar

Este site é um **protótipo para apresentar ao cliente**. Tudo que não veio do cliente está marcado aqui. Nada abaixo deve ir ao ar sem confirmação.

Regra do projeto: o conteúdo mora em `src/content/` e as imagens provisórias em `public/placeholder/`. Trocar o arquivo ou o valor basta; os componentes não mudam.

| O quê | Onde está | Situação hoje | Trocar por |
| --- | --- | --- | --- |
| Logo (P no oval) | `src/components/Logo.tsx` | Recriado em SVG a partir do perfil do Instagram | Logo oficial em vetor (SVG) e manual de marca |
| Fonte/cores da marca | `src/app/globals.css` (`:root`) | Rosa `#e5017e`, azul-noite `#05070f`, Barlow Condensed / Manrope / Unbounded | Manual de marca |
| Cena do hero (luzes, feixes, laser, multidão) | `src/three/Background.tsx` | 100% gerada por shader, sem imagem | Mantém. Se houver aftermovie, ligar `heroVideo` em `src/lib/features.ts` e colocar `public/media/hero.mp4` (e `.webm`) |
| Vídeo do hero | `public/media/hero.mp4`, `hero.webm` | Vídeo livre de drone sobre multidão, **desligado** (`heroVideo: false`) | Aftermovie/vídeo original da casa |
| Tour 3D "A Casa" | `src/three/CasaScene.tsx`, `src/content/casa.ts` | Maquete feita de formas simples, marcada como "Representação ilustrativa" | Planta baixa e fotos reais; modelar a casa de verdade |
| Imagens fixas do tour (reduced motion, aparelho fraco, sem WebGL) | `public/placeholder/casa/stop-01.jpg … stop-06.jpg` | Capturas da própria maquete | Fotos reais de cada ambiente |
| Textos dos setores e das paradas do tour | `src/content/casa.ts` | Redação provisória | Descrição oficial de pista, VIP, sidestage, camarote |
| Agenda (artistas, datas, horários) | `src/content/agenda.ts` | Semana de Réveillon 2027, a partir do print enviado | Agenda confirmada |
| Fotos dos artistas | `public/placeholder/artists/` + campo `photo` | Pasta vazia; o site usa arte gerada (duotone com iniciais) | Fotos de press kit com autorização |
| "1º lote · R$ —" e selo "Últimos ingressos" nos cards | `src/content/agenda.ts` (`lote`, `badge`) | **Mock**: sem preço, selos de exemplo em Livinho, Artbat e Réveillon | Lote e preço reais, vindos da Sympla |
| Links de ingresso | `src/content/agenda.ts` (`ticketUrl`, `ticketConfirmed`) | Só **Artbat** tem link real da Sympla. As outras noites abrem o WhatsApp | Um link da Sympla por noite |
| Selo "com Heineken" | `src/content/site.ts` (`SPONSOR`) | Vem do print da agenda | Confirmar com o cliente se pode ser usado |
| Preços/setores na seção Ingressos | `src/content/casa.ts` (`SECTORS`) + `src/components/Tickets.tsx` | Cartões de setor sem valor | Setores e valores reais |
| Número de WhatsApp | variável `NEXT_PUBLIC_WHATSAPP` | Vazio: o link abre o WhatsApp para escolher o contato | Número com DDI e DDD, só dígitos |
| Endereço e coordenadas | `src/content/site.ts` | Estrada do Mar (RS-389), Xangri-lá. Coordenadas **aproximadas** (-29.7715, -50.0575) | Endereço exato e coordenadas da entrada |
| Rotas e tempos de viagem | `src/content/rotas.ts` | Estimativas calculadas por rota rodoviária (Porto Alegre, Capão da Canoa, Atlântida, Tramandaí) | Revisar depois de confirmar as coordenadas |
| Mapa | `src/components/MapView.tsx` | Estilo escuro gratuito (OpenFreeMap) recolorido na marca; worker em `public/vendor/` | Mantém, ou trocar por provedor do cliente |
| Rede Privilège | `src/content/rede.ts` | Cidades e anos do briefing. Instagram das outras unidades aponta para `@privilegebrasil` | Handles de Juiz de Fora, Búzios e Vitória |
| Capacidade (2.500) e "25+ anos / 4 clubs" | `src/content/site.ts`, `src/content/rede.ts` | Vêm do briefing do cliente | Confirmar números |
| Som ambiente | `src/lib/audio.ts` | Loop de house gerado em código, **desligado por padrão**; só toca depois do clique em "Som" | Trilha licenciada |
| Instagram do rodapé | `src/content/site.ts` | `@privilegesul` e `@privilegebrasil` | Confirmar |
| Analytics | `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_META_PIXEL_ID` | Desligados | IDs do cliente |
| Domínio | `NEXT_PUBLIC_SITE_URL` | `https://privilegesul.com.br` (padrão) | Domínio final |
| Formulário "Lista" | `src/components/Newsletter.tsx` | Valida e abre o WhatsApp; não grava em lugar nenhum | Integração com CRM/lista do cliente |

## O que pedir ao cliente depois da aprovação
1. Logo oficial em vetor e manual de marca.
2. Fotos e vídeos originais da casa e das noites, e um aftermovie.
3. Planta baixa da casa (para o tour 3D ficar fiel).
4. Endereço exato e coordenadas da entrada.
5. Número de WhatsApp da casa.
6. Link da Sympla de cada noite, com lote e preço.
7. Agenda confirmada (artistas, horários).
8. Press kit e fotos autorizadas dos artistas.
9. Instagram das outras unidades (Juiz de Fora, Búzios, Vitória).
10. Regras da casa (idade, dress code) e confirmação do uso do selo Heineken.
