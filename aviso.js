/* Páginas de entrada (GitHub Pages) — avisos do consultório
   O sistema/app roda dentro do quadro do Google Apps Script e manda recados para cá:
   'pronto' (oferece ativar avisos), 'contador' (número no título e no ícone) e 'notificar'
   (aviso do aparelho quando a página está em segundo plano). */
(function(){
  var base = document.title, reg = null;
  var temAviso = 'Notification' in window && 'serviceWorker' in navigator;
  var icone = (document.querySelector('link[rel="apple-touch-icon"]') || {}).href || '';
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').then(function(r){ reg = r; }).catch(function(){});

  function guardado(k){ try { return localStorage.getItem(k); } catch (e) { return null; } }
  function guardar(k, v){ try { localStorage.setItem(k, v); } catch (e) {} }

  function barra(){
    if (!temAviso || Notification.permission !== 'default' || guardado('avisos_dispensado') || document.getElementById('barraAviso')) return;
    var b = document.createElement('div'); b.id = 'barraAviso'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Ativar avisos');
    b.innerHTML = '<span>Quer receber avisos de novas mensagens e respostas?</span><button type="button" data-sim>Ativar avisos</button><button type="button" data-nao aria-label="Agora não">Agora não</button>';
    document.body.appendChild(b);
    b.querySelector('[data-sim]').onclick = function(){ Notification.requestPermission().then(function(){ b.remove(); }); };
    b.querySelector('[data-nao]').onclick = function(){ guardar('avisos_dispensado', '1'); b.remove(); };
  }
  function contador(n){
    document.title = (n ? '(' + n + ') ' : '') + base;
    try { if (navigator.setAppBadge) { if (n) navigator.setAppBadge(n); else navigator.clearAppBadge(); } } catch (e) {}
  }
  function notificar(d){
    if (document.visibilityState === 'visible') return;            // com a página aberta, o próprio app mostra o aviso na tela
    if (!temAviso || Notification.permission !== 'granted') return;
    var op = {body:d.texto || '', icon:icone, badge:icone, tag:d.tag || undefined, renotify:!!d.tag, data:{url:location.pathname}};
    (reg ? Promise.resolve(reg) : navigator.serviceWorker.ready).then(function(r){ return r.showNotification(d.titulo || 'Consultório', op); })
      .catch(function(){ try { new Notification(d.titulo || 'Consultório', op); } catch (e) {} });
  }
  window.addEventListener('message', function(e){
    var h = ''; try { h = new URL(e.origin).hostname; } catch (x) {}
    if (!/(^|\.)googleusercontent\.com$/.test(h) && h !== 'script.google.com') return;
    var d = e.data; if (!d || d.tipo !== 'consultorio-pamella') return;
    if (d.acao === 'pronto') barra();
    else if (d.acao === 'contador') contador(d.n || 0);
    else if (d.acao === 'notificar') notificar(d);
  });
  var css = document.createElement('style');
  css.textContent = '#barraAviso{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:10;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:12px 14px;border-radius:16px;background:#FFF8EE;color:#1F2A20;box-shadow:0 10px 30px rgba(0,0,0,.3);font:500 15px/1.35 system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto}' +
    '#barraAviso span{flex:1 1 220px}#barraAviso button{min-height:44px;padding:0 16px;border-radius:12px;border:0;font:600 15px system-ui,-apple-system,sans-serif;cursor:pointer}' +
    '#barraAviso [data-sim]{background:#234B38;color:#fff}#barraAviso [data-nao]{background:transparent;color:#234B38}';
  document.head.appendChild(css);
})();
