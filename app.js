(async function () {
  const $ = s => document.querySelector(s);
  const app = $('#app');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const j = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
  const fmt = d => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

  let site, posts, projetos;
  try { [site, posts, projetos] = await Promise.all([j('data/site.json'), j('data/posts.json'), j('data/projetos.json')]); }
  catch (e) { app.innerHTML = '<p class="vazio">Erro ao carregar dados. Abra via servidor (veja o README), não direto pelo arquivo.</p>'; return; }
  posts.sort((a, b) => b.data.localeCompare(a.data));

  // ---- tema ----
  const btn = $('#tema');
  const setTema = t => { document.documentElement.dataset.tema = t; localStorage.setItem('tema', t); btn.textContent = t === 'escuro' ? '☀' : '☾'; };
  setTema(document.documentElement.dataset.tema);
  btn.onclick = () => setTema(document.documentElement.dataset.tema === 'escuro' ? 'claro' : 'escuro');

  document.title = site.nome + ' — ' + site.titulo;
  $('#rodape').innerHTML = site.links.map(l => `<a href="${esc(l.url)}" rel="noopener">${esc(l.nome)}</a>`).join('') +
    `<br>© ${new Date().getFullYear()} ${esc(site.nome)} · feito à mão, sem framework.`;

  // ---- componentes ----
  const tagsHtml = (ts, clicavel) => `<div class="tags">${ts.map(t => clicavel
    ? `<button class="tag" data-tag="${esc(t)}">${esc(t)}</button>` : `<span class="tag">${esc(t)}</span>`).join('')}</div>`;
  const item = p => `<li><a class="item" href="#/artigo/${p.slug}">
      <time datetime="${p.data}">${fmt(p.data)}</time>
      <div><h3>${esc(p.titulo)}</h3><p>${esc(p.resumo)}</p>${tagsHtml(p.tags)}</div></a></li>`;
  const ficha = p => `<article class="ficha"><h3>${esc(p.nome)}</h3><p>${esc(p.descricao)}</p>${tagsHtml(p.tecnologias)}
      <div class="links">${p.demo ? `<a href="${esc(p.demo)}" rel="noopener">demo ↗</a>` : ''}${p.codigo ? `<a href="${esc(p.codigo)}" rel="noopener">código ↗</a>` : ''}</div></article>`;

  // ---- páginas ----
  function home() {
    app.innerHTML = `
      <section class="hero">
        <p class="etiqueta">${esc(site.titulo)}</p>
        <h1>${site.apresentacao}</h1>
        <p>${esc(site.sobreCurto)}</p>
      </section>
      <section class="secao"><header><h2>Últimos artigos</h2><a href="#/artigos">ver todos →</a></header>
        <ul class="lista">${posts.slice(0, 4).map(item).join('')}</ul></section>
      <section class="secao"><header><h2>Projetos em destaque</h2><a href="#/projetos">ver todos →</a></header>
        <div class="grade">${projetos.filter(p => p.destaque).map(ficha).join('')}</div></section>`;
  }

  function artigos() {
    const todas = [...new Set(posts.flatMap(p => p.tags))].sort();
    let ativa = new URLSearchParams(location.hash.split('?')[1] || '').get('tag') || '';
    app.innerHTML = `<p class="etiqueta">${posts.length} textos</p><h1>Artigos</h1>
      <div class="ferramentas"><input id="busca" type="search" placeholder="buscar por título, resumo ou tag…" aria-label="Buscar artigos">
      <div class="tags" id="filtros">${todas.map(t => `<button class="tag" data-tag="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>
      <ul class="lista" id="resultado"></ul>`;
    const q = $('#busca');
    const desenhar = () => {
      const termo = q.value.trim().toLowerCase();
      const r = posts.filter(p => (!ativa || p.tags.includes(ativa)) &&
        (!termo || (p.titulo + ' ' + p.resumo + ' ' + p.tags.join(' ')).toLowerCase().includes(termo)));
      $('#resultado').innerHTML = r.length ? r.map(item).join('') : '<li class="vazio">Nada encontrado por aqui.</li>';
      document.querySelectorAll('#filtros .tag').forEach(b => b.classList.toggle('ativa', b.dataset.tag === ativa));
    };
    q.oninput = desenhar;
    $('#filtros').onclick = e => { const b = e.target.closest('[data-tag]'); if (!b) return; ativa = ativa === b.dataset.tag ? '' : b.dataset.tag; desenhar(); };
    desenhar();
  }

  async function artigo(slug) {
    const i = posts.findIndex(p => p.slug === slug);
    if (i < 0) return naoEncontrado();
    const p = posts[i];
    const txt = await fetch(`posts/${slug}.md`).then(r => r.text());
    const { body } = MD.frontmatter(txt);
    const { html, toc } = MD.render(body);
    const min = Math.max(1, Math.round(body.split(/\s+/).length / 200));
    const ant = posts[i + 1], prox = posts[i - 1];
    document.title = p.titulo + ' — ' + site.nome;
    app.innerHTML = `<article class="artigo">
      <header><div class="meta"><time datetime="${p.data}">${fmt(p.data)}</time><span>${min} min de leitura</span></div>
        <h1>${esc(p.titulo)}</h1>${tagsHtml(p.tags)}</header>
      ${toc.length > 2 ? `<nav class="sumario"><span class="etiqueta">Neste artigo</span><ol>${toc.map(t => `<li><a href="#" data-ancora="${t.id}">${esc(t.t)}</a></li>`).join('')}</ol></nav>` : ''}
      <div class="prosa">${html.replace(/__SLUG__/g, slug)}</div>
      <nav class="navpost"><span>${ant ? `<a href="#/artigo/${ant.slug}">← ${esc(ant.titulo)}</a>` : ''}</span><span style="text-align:right">${prox ? `<a href="#/artigo/${prox.slug}">${esc(prox.titulo)} →</a>` : ''}</span></nav>
    </article>`;
    document.querySelectorAll('.prosa pre').forEach(pre => {
      const b = document.createElement('button'); b.className = 'copiar'; b.textContent = 'copiar';
      b.onclick = () => navigator.clipboard.writeText(pre.querySelector('code').textContent).then(() => { b.textContent = 'copiado!'; setTimeout(() => b.textContent = 'copiar', 1500); });
      pre.appendChild(b);
    });
  }

  function projetosPg() {
    app.innerHTML = `<p class="etiqueta">coisas que construí</p><h1>Projetos</h1><div class="grade">${projetos.map(ficha).join('')}</div>`;
  }

  function sobre() {
    const { html } = MD.render(site.sobre.join('\n\n'));
    app.innerHTML = `<p class="etiqueta">quem escreve</p><h1>Sobre</h1><div class="prosa">${html.replace(/<a class="ancora".*?<\/a>/g, '')}</div>
      <div class="secao"><header><h2>Onde me achar</h2></header><ul>${site.links.map(l => `<li><a href="${esc(l.url)}" rel="noopener">${esc(l.nome)}</a></li>`).join('')}</ul></div>`;
  }

  function naoEncontrado() { app.innerHTML = '<h1>404</h1><p>Essa página não está no caderno. <a href="#/">Voltar ao início</a>.</p>'; }

  // ---- roteador ----
  async function rotear() {
    const [, rota, arg] = location.hash.split('?')[0].split('/');
    document.title = site.nome + ' — ' + site.titulo;
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('ativo', a.dataset.nav === (rota === 'artigo' ? 'artigos' : rota)));
    if (!rota) home(); else if (rota === 'artigos') artigos(); else if (rota === 'artigo') await artigo(arg);
    else if (rota === 'projetos') projetosPg(); else if (rota === 'sobre') sobre(); else naoEncontrado();
    scrollTo(0, 0); app.focus({ preventScroll: true });
  }
  addEventListener('hashchange', rotear);
  rotear();

  // tag clicada fora da página de artigos -> filtra; âncoras internas -> rolam
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-ancora]');
    if (a) { e.preventDefault(); document.getElementById(a.dataset.ancora)?.scrollIntoView({ behavior: 'smooth' }); return; }
    const t = e.target.closest('button.tag[data-tag]');
    if (t && !$('#filtros')) location.hash = '#/artigos?tag=' + encodeURIComponent(t.dataset.tag);
  });

  // barra de progresso de leitura
  addEventListener('scroll', () => {
    const h = document.documentElement;
    $('#progresso').style.width = location.hash.startsWith('#/artigo/') ? (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%' : '0';
  }, { passive: true });
})();
