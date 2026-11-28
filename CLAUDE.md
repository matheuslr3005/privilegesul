# Privilège Xangri-lá — diretrizes do projeto

Privilège é uma casa **de alto padrão, premium e socialite**. O site precisa parecer uma marca de luxo:
limpo, silencioso, elegante, com muito respiro. Movimento e 3D existem, mas sempre **sutis e a serviço da marca**.

## Direção visual (obrigatória)
- Tipografia: serifada editorial (Cormorant) para títulos, Manrope light para texto, Unbounded só no wordmark.
- Paleta: azul-marinho profundo da marca + marfim. Vinho/bordô só como toque muito discreto. Sem cores saturadas.
- Muito espaço em branco, linhas finas (hairline), cantos retos ou levemente arredondados, textos curtos.
- 3D: peça única e polida (emblema oval + P), movimento lento. Luz suave, nada que lembre pista de dança.
- Motion: lento, com ease longo (expo/power), reveals em máscara, parallax mínimo.

## NÃO fazer (a menos que o cliente peça explicitamente)
- Nada com cara de balada/discoteca: bola de espelhos, feixes/canhões de luz, laser, strobe, neon, glitter.
- Sem faixa/marquee de texto rolando na horizontal.
- Sem trilha/som, botões "entrar com som/sem som", equalizador.
- Sem cores gritantes, contagens em fonte pesada/gigante, botões giratórios chamativos, cursor vermelho grande.
- Sem texto contornado (stroke) em fonte variável, sem gradientes "arco-íris" em tipografia.
- Não inventar números, serviços ou fatos sobre a casa; marcar como provisório (TODO cliente).

## Stack
React + Vite + TypeScript, Three.js via R3F, GSAP (ScrollTrigger/SplitText), Lenis.
O estado de scroll/ponteiro compartilhado com o WebGL fica em `src/lib/store.ts`.
