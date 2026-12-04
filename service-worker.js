const CACHE_PREFIX = "angelwissen-shell-";
const CACHE_NAME = `${CACHE_PREFIX}v77`;
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./data.csv.js",
  "./data.js",
  "./schonzeiten.csv.js",
  "./schonzeiten.js",
  "./fischwissen.csv.js",
  "./knoten.js",
  "./fischwissen.js",
  "./app.js",
  "./koederbild.js",
  "./farbwahl.js",
  "./farbwahl.css",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./assets/Knots/clinch-3d.svg",
  "./assets/Knots/verbesserter-clinch-3d.svg",
  "./assets/Knots/albright-3d.svg",
  "./assets/Knots/turle-3d.svg",
  "./assets/Knots/schlaufe-3d.svg",
  "./assets/Knots/blut-3d.svg",
  "./assets/Knots/plaettchenhaken-3d.svg",
  "./assets/Knots/stopper-3d.svg",
  "./assets/Knots/springerschlaufe-3d.svg",
  "./assets/Knots/spule-3d.svg",
  "./assets/Knots/grinner-3d.svg",
  "./assets/Knots/doppelter-grinner-3d.svg",
  "./assets/Knots/dropshot-3d.svg",
  "./assets/Knots/dropshot-palomar-3d.svg",
  "./assets/Knots/dropshot-loop-3d.svg",
  "./assets/Fische/Karpfen.jpg",
  "./assets/Fische/Karausche.jpg",
  "./assets/Fische/Barbe.jpg",
  "./assets/Fische/Brassen.jpg",
  "./assets/Fische/Rotauge.jpg",
  "./assets/Fische/Rotfeder.jpg",
  "./assets/Fische/Schleie.jpg",
  "./assets/Fische/Elritze.jpg",
  "./assets/Fische/Hecht.jpg",
  "./assets/Fische/Quappe.jpg",
  "./assets/Fische/Wels.jpg",
  "./assets/Fische/Bachforelle.jpg",
  "./assets/Fische/Bachsaibling.jpg",
  "./assets/Fische/Aesche.jpg",
  "./assets/Fische/Huchen.jpg",
  "./assets/Fische/Regenbogenforelle.jpg",
  "./assets/Fische/Nase.jpg",
  "./assets/Fische/Rapfen.jpg",
  "./assets/Fische/Schwarzer_Zwergwels.jpg",
  "./assets/Fische/Koppe.jpg",
  "./assets/Fische/Flussbarsch.jpg",
  "./assets/Fische/Zander.jpg",
  "./assets/Fische/Aal.jpg",
  "./assets/Fische/Doebel.jpg",
  "./assets/Fische/Stoer.jpg",
  "./assets/Fische/Schwarzmundgrundel.jpg"
];
const SHELL_PATHS = new Set(APP_SHELL.map((path) => new URL(path, self.location).pathname));

function shellRequests() {
  return APP_SHELL.map((url) => new Request(url, { cache: "reload" }));
}

// Bilder einzeln und mit Wiederholung laden: Frueher scheiterte die ganze Installation,
// wenn auch nur ein Bild ueber das WLAN abbrach. Dann blieb die alte Version aktiv und
// unterwegs fehlten die Knotenbilder.
const KERN = APP_SHELL.filter((path) => !path.startsWith("./assets/"));
const BILDER = APP_SHELL.filter((path) => path.startsWith("./assets/"));

function bildLaden(cache, path, versuche) {
  return cache.add(new Request(path, { cache: "reload" }))
    .catch((err) => (versuche > 1 ? bildLaden(cache, path, versuche - 1) : Promise.reject(err)));
}

function fehlendeBilderLaden() {
  return caches.open(CACHE_NAME).then((cache) => Promise.allSettled(
    BILDER.map((path) => cache.match(path).then((hit) => hit || bildLaden(cache, path, 3)))
  ));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(KERN.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => fehlendeBilderLaden())
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
  if (event.data === "BILDER_PRUEFEN") event.waitUntil(fehlendeBilderLaden());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      // Cache Storage gilt fuer die ganze Origin. Nur eigene alte Caches
      // loeschen, sonst raeumt dieser Worker fremde Apps auf demselben Host ab.
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
      .then(() => fehlendeBilderLaden())
  );
});

// Netzwerk zuerst: Seite und Skripte kommen so immer aus derselben Version.
// Stale-while-revalidate konnte altes index.html mit neuem app.js mischen
// (fehlende Elemente -> Fischkarten oeffneten nicht mehr). Cache nur offline.
// Ausserhalb des Heim-WLANs ist der Mac-Server nicht erreichbar; die Anfrage
// schlaegt dann oft nicht sofort fehl, sondern haengt (App blieb schwarz).
// Darum nach NETWORK_TIMEOUT_MS auf den Cache ausweichen.
const NETWORK_TIMEOUT_MS = 3000;
// Nach einem Timeout oder Fehler kurz direkt aus dem Cache liefern, damit nicht
// jede Datei der Seite erneut 3 Sekunden auf den Mac wartet.
const OFFLINE_HOLD_MS = 30000;
let offlineUntil = 0;

function networkFirst(event, cacheKey, istSeite) {
  const network = fetch(event.request, { cache: "no-cache" }).then((response) => {
    if (response && response.ok) {
      const copy = response.clone();
      return caches.open(CACHE_NAME)
        .then((cache) => cache.put(cacheKey, copy))
        .then(() => response, () => response);
    }
    return response;
  });
  // Lebensdauer des Workers verlaengern, damit ein spaet ankommendes Update noch im Cache landet.
  event.waitUntil(network.then(() => undefined, () => undefined));
  const fromCache = () => caches.match(cacheKey).then((cached) => cached || (istSeite ? caches.match("./index.html") : undefined));
  const markOffline = () => { offlineUntil = Date.now() + OFFLINE_HOLD_MS; };

  if (Date.now() < offlineUntil) {
    network.then(() => { offlineUntil = 0; }, () => undefined);
    return fromCache().then((cached) => cached || network);
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (response) => {
      if (settled || !response) return;
      settled = true;
      resolve(response);
    };
    const timer = setTimeout(() => { markOffline(); fromCache().then(finish); }, NETWORK_TIMEOUT_MS);
    network
      .then((response) => { clearTimeout(timer); finish(response); })
      .catch(() => {
        clearTimeout(timer);
        markOffline();
        fromCache().then((cached) => {
          if (settled) return;
          settled = true;
          resolve(cached || Response.error());
        });
      });
  });
}

self.addEventListener("fetch", (event) => {
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;
  if (event.request.mode === "navigate") {
    event.respondWith(networkFirst(event, "./index.html", true));
    return;
  }
  if (SHELL_PATHS.has(requestUrl.pathname)) {
    event.respondWith(networkFirst(event, requestUrl.pathname));
    return;
  }
  event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request).catch(() => cached)));
});
