/* Turns an RSS feed opened in a browser into a readable page with links. It replaces XSLT, which browsers are
   removing. The text of the feed is only ever written as text, and only http(s) addresses become links. */
(function () {
  var rss = document.documentElement;
  var channel = rss.querySelector('channel');
  if (rss.localName !== 'rss' || !channel) return;
  var T = {
    en: { site: 'All articles', copy: 'Copy', done: 'Copied', how: 'This is an RSS feed. Paste the address into your reader and new articles will show up there.' },
    pl: { site: 'Wszystkie artykuły', copy: 'Kopiuj', done: 'Skopiowano', how: 'To jest kanał RSS. Wklej adres do swojego czytnika, a nowe artykuły będą się w nim pojawiać.' },
    de: { site: 'Alle Artikel', copy: 'Kopieren', done: 'Kopiert', how: 'Das ist ein RSS-Feed. Füg die Adresse in deinen Reader ein, dann erscheinen neue Artikel dort.' },
    es: { site: 'Todos los artículos', copy: 'Copiar', done: 'Copiado', how: 'Esto es un canal RSS. Pega la dirección en tu lector y los artículos nuevos aparecerán ahí.' },
    it: { site: 'Tutti gli articoli', copy: 'Copia', done: 'Copiato', how: 'Questo è un feed RSS. Incolla l’indirizzo nel tuo lettore e i nuovi articoli compariranno lì.' }
  };
  var lang = text(channel, 'language').slice(0, 2);
  var t = T[lang] || T.en;

  function child(node, name) {
    for (var c = node.firstElementChild; c; c = c.nextElementSibling) if (c.localName === name && c.namespaceURI === null) return c;
    return null;
  }
  function text(node, name) { var c = child(node, name); return c ? c.textContent.trim() : ''; }
  function web(url) { try { var u = new URL(url, location.href); return /^https?:$/.test(u.protocol) ? u.href : '#'; } catch (e) { return '#'; } }
  /* Absolute addresses in the feed name the live site; on any other host stay on that host. */
  function here(url) { var u = web(url); return u === '#' ? u : u.replace(/^https:\/\/wojciech\.io(?=\/)/, location.origin); }
  function el(name, attrs, kids) {
    var n = document.createElementNS('http://www.w3.org/1999/xhtml', name);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (k) { n.append(k); });
    return n;
  }

  var name = text(channel, 'title').split(' · ');
  var self = location.origin + location.pathname;
  var button = el('button', { type: 'button' }, [t.copy]);
  button.addEventListener('click', function () {
    navigator.clipboard.writeText(self).then(function () {
      button.textContent = t.done;
      setTimeout(function () { button.textContent = t.copy; }, 1600);
    }, function () {});
  });
  var date = new Intl.DateTimeFormat(lang || 'en', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  var items = Array.prototype.filter.call(channel.children, function (c) { return c.localName === 'item'; }).map(function (item) {
    var pic = item.getElementsByTagNameNS('http://search.yahoo.com/mrss/', 'content')[0];
    var day = new Date(text(item, 'pubDate'));
    return el('li', {}, [el('a', { href: here(text(item, 'link')) }, [
      el('img', { src: pic ? here(pic.getAttribute('url')) : '/favicon-192x192.png', alt: '', width: '336', height: '189', loading: 'lazy', decoding: 'async' }),
      el('div', {}, [el('time', { datetime: day.toISOString().slice(0, 10) }, [date.format(day)]), el('b', {}, [text(item, 'title')]), el('p', {}, [text(item, 'description')])])
    ])]);
  });

  document.replaceChild(el('html', { lang: lang || 'en' }, [
    el('head', {}, [el('title', {}, [name[0] + ' · RSS']), el('meta', { name: 'viewport', content: 'width=device-width, initial-scale=1' }), el('meta', { name: 'robots', content: 'noindex' }), el('link', { rel: 'icon', href: '/favicon.svg' })]),
    el('body', {}, [
      el('nav', { 'class': 'f-top' }, [el('a', { href: '/' }, [el('img', { src: '/revolution/h/brand/favicon.svg', alt: '', width: '28', height: '28' }), name[0]]), el('a', { href: here(text(channel, 'link')) }, [t.site])]),
      el('main', {}, [
        el('h1', {}, [(name[1] || name[0]) + ' RSS']),
        el('p', { 'class': 'f-lead' }, [text(channel, 'description')]),
        el('div', { 'class': 'f-get' }, [el('code', {}, [self]), button]),
        el('p', { 'class': 'f-how' }, [t.how]),
        el('ol', { 'class': 'f-list' }, items)
      ])
    ])
  ]), rss);
})();
