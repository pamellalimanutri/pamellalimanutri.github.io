/* Service worker mínimo: permite os avisos do aparelho e abre o app ao tocar no aviso */
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({type:'window', includeUncontrolled:true}).then(function(l){
    for (var i = 0; i < l.length; i++) if (new URL(l[i].url).pathname === url && 'focus' in l[i]) return l[i].focus();
    return self.clients.openWindow(url);
  }));
});
