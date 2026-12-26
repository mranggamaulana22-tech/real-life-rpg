// Hanya menyimpan halaman pembuka dan logonya supaya muncul tanpa menunggu jaringan.
// Halaman berisi data tidak pernah disimpan di sini.
const NAMA = "pembuka-v1";
const BERKAS = ["/buka.html", "/art/ikon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(NAMA).then((c) => c.addAll(BERKAS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((semua) => Promise.all(semua.filter((k) => k !== NAMA).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || !BERKAS.includes(url.pathname)) return;
  // Pakai simpanan dulu, lalu perbarui diam-diam untuk pembukaan berikutnya.
  const baru = fetch(e.request).then(async (r) => {
    if (r.ok) await (await caches.open(NAMA)).put(url.pathname, r.clone());
    return r;
  });
  e.waitUntil(baru.catch(() => {}));
  e.respondWith(caches.match(url.pathname).then((simpan) => simpan ?? baru));
});
