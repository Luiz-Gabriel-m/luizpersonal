## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

---

# Regras do Projeto — Padrão VL Tech Studio

Este repositório segue o **Padrão Oficial de Engenharia e Design da VL Tech**. Base de conhecimento completa em `padrao-criacao/` e `processo-criacao-local/`; skill operacional em `.agents/skills/vl-tech-web-studio/SKILL.md`.

## Mapa do projeto (Astro, saída estática)

- `src/data/site.ts` — fonte única de nome, links oficiais (Instagram, MFIT), domínio e textos de SEO.
- `src/styles/variables.css` (tokens) · `src/styles/layout.css` (base, nav, botões, rodapé) · `src/styles/sections/*.css` (1 arquivo por seção).
- `src/components/*.astro` — 1 componente por seção, na ordem do DOM em `src/pages/index.astro`.
- `src/scripts/*.ts` — módulos de comportamento (loader, navegação, reveal, marquee); `src/scripts/main.ts` inicializa na ordem do DOM.
- `public/js/boot-flag.js` — único script síncrono (marca `.js` no `<html>`), sem script inline.
- `vercel.json` — CSP estrito + headers de segurança + cache. `.vercelignore` protege arquivos internos.

## Regras Obrigatórias

1. **Nunca inventar** números de WhatsApp, URLs, depoimentos, preços, métricas ou biografias. Todo link oficial vive em `src/data/site.ts`.
2. **Performance 60/120fps:** animar só `transform`/`opacity`; zero `filter: blur()` animado; zero `getBoundingClientRect()` em `scroll`/`mousemove`/`rAF`; `position: sticky` nativo (nunca `pin`); `body { overflow-x: clip }`; loops pausam fora da viewport e com aba oculta; respeitar `prefers-reduced-motion`.
3. **Padrão Blindado:** zero `<script>` inline executável (conferir `dist/` após `npm run build`), zero `innerHTML`, `target="_blank" rel="noopener noreferrer"` em links externos, `try/catch` em APIs de ambiente.
4. **Assinatura VL Tech:** `.vl-tech-credit-bar` estritamente após `</footer>`, sem alterar o `<footer>`.
5. **Auditoria final:** `npm run check` (build + `scripts/audit.mjs`, 50 verificações) + roteiro manual do `CHECKLIST-ENTREGA.md`. Zero comentários no código-fonte.
