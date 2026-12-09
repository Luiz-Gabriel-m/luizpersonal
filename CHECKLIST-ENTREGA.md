# Relatório de Entrega — Luiz Henrique Campos (Padrão VL Tech)

Auditoria final (Passo 3) em 2026-12-08. Resultado: **10/10 itens pré-entrega**, **49/50 verificações automáticas** (`npm run check`), CLS medido **0.0000**.

## Como repetir esta auditoria

```
npm run check      # build de produção + scripts/audit.mjs (falha com exit 1 se algo quebrar)
npm run audit      # só a auditoria, sobre o dist/ atual
```

Verificações manuais complementares (precisam de navegador): ver "Roteiro manual" no fim.

## Pendências com o cliente (antes de publicar)

- [ ] **Domínio definitivo:** atualizar `src/data/site-url.mjs` (hoje `https://luiztraining.vercel.app`). Canonical, Open Graph, sitemap, robots e JSON-LD derivam daqui.
- [ ] **Revisão de copy** pelo Luiz (metodologia, sobre, planos, FAQ). Nenhum número, depoimento, credencial ou preço foi inventado.
- [ ] **Foto:** `public/assets/images/luiz-henrique-campos.webp` (4:5, ~960×1200, < 150 KB). A seção Sobre detecta o arquivo no build; sem ele exibe o fallback com monograma.
- [ ] **Logo em alta resolução (SVG ou PNG ≥ 512 px):** a versão atual veio do WhatsApp (180 px) e foi recortada no círculo para o header e o ícone do iPhone.
- [ ] **Vídeo do hero:** loop de 12 s sem áudio (540×960, 1,9 MB) recortado do vídeo do "Café com o Personal". Para trocar, substitua `public/assets/video/hero.mp4` e `hero-poster.webp`.
- [ ] **Treinamento personalizado:** atendimento presencial confirmado pela bio do Instagram ("Consultoria Online e Presencial"); falta confirmar local e horários.
- [ ] **Café com o Personal:** as 6 pílulas e o manifesto foram escritos no tom do quadro, sem citar falas reais dos vídeos. Luiz deve revisar e, se quiser, trocar por frases dele.
- [ ] **Dados da bio usados no site:** "Ed. Física", "Performance • Saúde" e corrida "5k | 10k | 21k" (apresentada como área de atuação). Confirmar com o Luiz.
- [ ] **Pixels de anúncio (se houver):** URL em `src/scripts/pixels.ts` + domínio no CSP do `vercel.json`.

## Os 10 itens

| # | Item | Status | O que foi verificado/ajustado |
|---|---|---|---|
| 1 | Pixels após 1ª interação | OK | `src/scripts/pixels.ts` só injeta scripts após `pointerdown`/`keydown`/`scroll`/`touchstart`; nenhum gtag/fbq/clarity no HTML. Lista vazia até o cliente fornecer IDs. |
| 2 | WebP + lazy loading | OK | Única imagem de conteúdo (foto do Sobre) em WebP com `loading="lazy"` e `decoding="async"`. Acima da dobra não há mídia: o LCP é o título (texto), então não há o que priorizar com `fetchpriority`. OG e apple-touch-icon ficam em PNG por compatibilidade (WhatsApp/iOS). |
| 3 | Zero CLS | OK | CLS 0.0000 medido (load + rolagem completa). `aspect-ratio` na moldura da foto, `width`/`height` em todos os SVGs de ícone (ajuste deste passo), fonte com preload + fallback métrico, contador do preloader com caixa fixa. |
| 4 | Meta tags | OK | Title 60 caracteres; description **encurtada de 210 para 153** caracteres (ajuste); canonical absoluto. |
| 5 | Open Graph + Twitter | OK | og:title/description/image/url/type/locale/site_name; **adicionados** `og:image:type` e `twitter:image:alt`; imagem 1200×630 nas cores da marca. |
| 6 | JSON-LD | OK | `Person` (sameAs Instagram) + `Service` (canal de cadastro MFIT) + `FAQPage` + `WebSite`. **Enriquecido** com description, url, category e inLanguage. Sem endereço, telefone ou avaliações. |
| 7 | Responsividade | OK | Sem overflow horizontal em 375/768/1024/1280 px; `body { overflow-x: clip }`; alvos de toque ≥ 44 px (**logo do header corrigido de 42 → 44 px**). Links do rodapé têm 38 px (passam o mínimo WCAG 2.2 AA de 24 px; não alterados por regra do rodapé). |
| 8 | Zero vestígios de IA | OK | **Removidos 45 comentários** do código e o `console.error` de desenvolvimento. Sem Lorem ipsum/TODO/dados fictícios. O card "Treino A" do Hero é ilustrativo e está rotulado "Exemplo". |
| 9 | Lighthouse/PageSpeed | OK | JS 5,8 KB em módulo (não bloqueia o parser); CSS único; contraste AA em todo texto (**subtítulo do plano em destaque corrigido de 3,6:1 para 6,7:1**); `alt`/`aria-label` em todos os controles sem texto; `lang="pt-BR"`; `prefers-reduced-motion` global. |
| 10 | Segurança + relatório | OK | Ver tabela abaixo. Este arquivo + `scripts/audit.mjs` são o checklist repetível. |

## Segurança

| Pilar AppSec | Status |
|---|---|
| Auth/RBAC/IDOR, hash de senha, rate limiting, RLS | N/A: site estático, sem API, login ou banco. Cadastro e pagamento acontecem no MFIT Personal. |
| Segredos e criptografia | OK: nenhum segredo no repositório; HTTPS forçado (HSTS + `upgrade-insecure-requests`). |

Padrão blindado: CSP com `script-src 'self'` (sem `unsafe-inline`/`unsafe-eval`), `frame-ancestors 'none'`, `object-src 'none'`, HSTS 2 anos com preload, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, COOP. Zero script inline executável (o `boot-flag.js` é externo; o JSON-LD não executa). Zero `innerHTML`. Nenhum script externo, logo SRI não se aplica (a auditoria passa a exigir SHA-384 se algum for adicionado). Todos os 17 links `target="_blank"` com `rel="noopener noreferrer"`. `.vercelignore` protege padrão, skill, docs e scripts internos. Assinatura `.vl-tech-credit-bar` imediatamente após `</footer>`, sem alterações no rodapé.

Links oficiais: Instagram e MFIT são usados nas versões canônicas, sem `cnvx`/`fbclid` de rastreamento do Instagram; o MFIT recebe `utm_source=site&utm_medium=landing&utm_content=<botão>` para medir conversão por CTA.

## Roteiro manual (navegador)

1. `npm run build && npm run preview`.
2. DevTools → Console: 0 erros. Network: 0 respostas 404/bloqueadas por CSP.
3. Performance/Lighthouse (aba anônima): Performance, Acessibilidade, Boas práticas e SEO ≥ 95.
4. Layout shift: rolar a página inteira para baixo e para cima; CLS = 0.
5. Testar 375, 768, 1024 e 1440 px; abrir e fechar o menu mobile (Esc fecha).
6. Ativar "reduzir movimento" no sistema: sem animações contínuas.
7. Após o deploy: conferir cabeçalhos em securityheaders.com e prévia em um link de WhatsApp.
