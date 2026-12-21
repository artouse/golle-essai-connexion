// Gollé — essais E3/E4 : garde la page et la bibliothèque pour l'ouvrir sans Internet.
// N'intercepte jamais les échanges avec Supabase.
var CACHE = "golle-essai-synchro-v1";
var FICHIERS = ["synchro.html", "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  var page = u.origin === self.location.origin && u.pathname.endsWith("/synchro.html");
  var lib = u.href === FICHIERS[1];
  if (e.request.method !== "GET" || !(page || lib)) return;
  // Réseau d'abord (version à jour), copie gardée si pas d'Internet.
  e.respondWith(
    fetch(e.request).then(function (r) {
      if (r.ok) { var copie = r.clone(); caches.open(CACHE).then(function (c) { c.put(page ? "synchro.html" : FICHIERS[1], copie); }); }
      return r;
    }).catch(function () { return caches.match(page ? "synchro.html" : FICHIERS[1]); })
  );
});
