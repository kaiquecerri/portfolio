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
