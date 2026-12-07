// Mini conversor de Markdown (sem dependências). Retorna { html, toc }.
(function () {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const slug = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  function inline(s) {
    const codes = [];
    s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    s = esc(s)
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img alt="$1" src="$2" loading="lazy">')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^\w*])\*([^*]+)\*/g, '$1<em>$2</em>');
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + esc(codes[i]) + '</code>');
  }

  function render(src) {
    const lines = src.replace(/\r/g, '').split('\n');
    const out = [], toc = [];
    let i = 0;
    while (i < lines.length) {
      const l = lines[i];
      if (/^```/.test(l)) { // bloco de código
        const buf = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
        i++;
        out.push('<pre><code>' + esc(buf.join('\n')) + '</code></pre>');
      } else if (/^(#{1,4})\s+(.*)/.test(l)) {
        const [, h, t] = l.match(/^(#{1,4})\s+(.*)/);
        const n = h.length, id = slug(t);
        if (n === 2) toc.push({ id, t: t.replace(/[`*]/g, '') });
        out.push(`<h${n} id="${id}">${inline(t)}<a class="ancora" href="#/artigo/${'__SLUG__'}#${id}" data-ancora="${id}">#</a></h${n}>`);
        i++;
      } else if (/^---+\s*$/.test(l)) { out.push('<hr>'); i++; }
      else if (/^>\s?/.test(l)) {
        const buf = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
        out.push('<blockquote>' + inline(buf.join(' ')) + '</blockquote>');
      } else if (/^\|.*\|\s*$/.test(l) && /^\|[\s:|-]+\|\s*$/.test(lines[i + 1] || '')) { // tabela
        const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim()));
        const head = cells(l); i += 2;
        const rows = [];
        while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]));
        out.push('<div class="tabela"><table><thead><tr>' + head.map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>' +
          rows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>');
      } else if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
        const ord = /^\s*\d+\./.test(l), buf = [];
        while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i]))
          buf.push('<li>' + inline(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, '')) + '</li>');
        out.push(`<${ord ? 'ol' : 'ul'}>${buf.join('')}</${ord ? 'ol' : 'ul'}>`);
      } else if (!l.trim()) { i++; }
      else {
        const buf = [];
        while (i < lines.length && lines[i].trim() && !/^(```|#{1,4}\s|>|\||---+\s*$|\s*([-*]|\d+\.)\s+)/.test(lines[i])) buf.push(lines[i++]);
        out.push('<p>' + inline(buf.join(' ')) + '</p>');
      }
    }
    return { html: out.join('\n'), toc };
  }

  // separa o "front matter" (--- chave: valor ---) do corpo
  function frontmatter(txt) {
    const m = txt.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) return { meta: {}, body: txt };
    const meta = {};
    m[1].split('\n').forEach(r => { const k = r.match(/^(\w+):\s*(.*)$/); if (k) meta[k[1]] = k[2].trim(); });
    return { meta, body: m[2] };
  }

  window.MD = { render, frontmatter, slug };
})();
