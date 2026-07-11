// Service worker simples: guarda o "esqueleto" do app em cache
// para abrir mais rápido e funcionar offline (envio fica pendente
// na fila local até haver internet novamente).

var CACHE_NOME = "diario-anotacoes-v1";
var ARQUIVOS = [
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", function(evento){
  evento.waitUntil(
    caches.open(CACHE_NOME).then(function(cache){
      return cache.addAll(ARQUIVOS);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function(evento){
  evento.waitUntil(
    caches.keys().then(function(chaves){
      return Promise.all(
        chaves.filter(function(chave){ return chave !== CACHE_NOME; })
              .map(function(chave){ return caches.delete(chave); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function(evento){
  // Nunca guarda em cache chamadas ao Apps Script (precisam ir sempre à rede)
  if(evento.request.url.indexOf("script.google.com") !== -1 ||
     evento.request.url.indexOf("nominatim.openstreetmap.org") !== -1){
    return;
  }
  evento.respondWith(
    caches.match(evento.request).then(function(respostaCache){
      return respostaCache || fetch(evento.request);
    })
  );
});
