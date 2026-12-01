// Necessario perché Android proponga "Installa". Non salva dati: lascia passare tutto alla rete.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () { /* nessuna cache: sempre dati aggiornati */ });
