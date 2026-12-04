# Portfólio + artigos

Site estático, sem build e sem dependências.

## Rodar localmente

```powershell
cd portfolio
python -m http.server 8000
```

Abra http://localhost:8000 (precisa de servidor porque o site carrega JSON/Markdown via `fetch`).

## Personalizar

- `data/site.json`: nome, apresentação, sobre e links.
- `data/projetos.json`: seus projetos.
- `data/posts.json` + `posts/*.md`: artigos.
- `style.css`: cores e fontes (variáveis no topo).

## Publicar de graça (GitHub Pages)

1. Crie um repositório no GitHub (ex.: `portfolio`) e envie esta pasta.
2. Em **Settings → Pages**, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)`.
3. Em ~1 min o site fica em `https://SEU-USUARIO.github.io/portfolio/`.

Dica: um repositório chamado `SEU-USUARIO.github.io` serve na raiz do domínio. Alternativas gratuitas: Cloudflare Pages e Netlify.
