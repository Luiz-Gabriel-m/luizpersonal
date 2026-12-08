# Luiz Henrique Campos — Personal Trainer

Landing page de consultoria fitness e treinamento personalizado. Astro (saída estática), CSS modular e TypeScript vanilla, com deploy na Vercel.

## Rodar

```
npm install
npm run dev
npm run build && npm run preview
```

## Onde editar

- Links oficiais (Instagram, MFIT), nome e SEO: `src/data/site.ts`
- Domínio: `src/data/site-url.mjs`
- Perguntas do FAQ (também alimentam o JSON-LD): `src/data/faq.ts`
- Seções: `src/components/*.astro` + `src/styles/sections/*.css`
- Cores, tipografia e espaçamentos: `src/styles/variables.css`
- Headers de segurança e cache: `vercel.json`

Padrão de criação: `AGENTS.md`, `padrao-criacao/`, `processo-criacao-local/`. Auditoria de entrega: `CHECKLIST-ENTREGA.md`.
