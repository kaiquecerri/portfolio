🇧🇷 Português · [🇺🇸 English](README.md)

# Portfólio + blog

Meu portfólio e blog técnico. Um site estático **sem etapa de build e sem dependências**: HTML, CSS e JavaScript puros, com um conversor de Markdown próprio e pequeno.

**No ar:** https://kaiquecerri.github.io/portfolio/
> O conteúdo do site (artigos e descrições de projetos) é em português.

![Página inicial](docs/screenshots/01-home.png)

## Funcionalidades

- **Artigos** em Markdown, com sumário, tempo de leitura, tags e filtro por tag.
- Página de **projetos** com tecnologias e links de demo e código.
- Página **sobre**, tema claro/escuro (segue o sistema e pode ser alternado) e barra de progresso de leitura.
- Rotas por hash (`#/artigos`, `#/projetos`, `#/sobre`), então funciona no GitHub Pages sem servidor.

| Projetos | Artigos |
|---|---|
| ![Projetos](docs/screenshots/02-projetos.png) | ![Artigos](docs/screenshots/03-artigos.png) |

## Rodando localmente

O site carrega JSON e Markdown com `fetch`, então precisa de um servidor local:

```powershell
python -m http.server 8000
```

Abra http://localhost:8000.

## Personalizando

- `data/site.json`: nome, apresentação, texto sobre e links.
- `data/projetos.json`: projetos (nome, descrição, tecnologias, URLs `demo` e `codigo`, `destaque` para destacar).
- `data/posts.json` + `posts/*.md`: artigos. Adicione uma entrada no `posts.json` e um arquivo Markdown com o nome do `slug`. Imagens ficam em `posts/img/`.
- `style.css`: cores e fontes (variáveis no topo).

## Estrutura

```text
index.html     estrutura da página
app.js         rotas e renderização
md.js          conversor de Markdown
style.css      estilos e temas
data/          metadados de site, projetos e artigos
posts/         artigos em Markdown (+ img/)
```

## Deploy

Publicado com GitHub Pages a partir da branch `main` (pasta raiz). Cada push na `main` atualiza o site.
