/* MTWEY 기운 처방소 v5.7 — Service Worker
 * Cache: mtwey-v4-hanji-10
 * Strategy: network-first with cache fallback.
 *  - Online: always tries the network so a new deploy reaches kiosks automatically, and refreshes the cache.
 *  - Offline (Wi-Fi drop at an event booth): falls back to the precached shell + 8 real stone photos
 *    so the kiosk keeps working and the result prescription always shows the real product photo.
 *  - v5.5: A안 landing hero photo (hero_flatlay.jpg) is precached alongside the 8 stone photos + E-2 seal.
 *  - v5.7: optional name input + Korean phonetic element (발음오행) reading in result & PNG (all offline JS).
 */
const CACHE_NAME = 'mtwey-v4-hanji-10';
const PRECACHE_URLS = [
    './',
    './index.html',
    './manifest.json',
    './icon-192.png',
    './icon-512.png',
    './apple-touch-icon.png',
    './images/fluorite.jpg',
    './images/citrine.jpg',
    './images/rose_quartz.jpg',
    './images/lapis.jpg',
    './images/strawberry.jpg',
    './images/black_tourmaline.jpg',
    './images/amethyst.jpg',
    './images/tiger_eye.jpg',
    './images/hero_flatlay.jpg',
    './images/seal_giun.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(PRECACHE_URLS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(
                keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    event.respondWith(
        fetch(request)
            .then((response) => {
                if (response && response.ok && response.type === 'basic') {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                }
                return response;
            })
            .catch(async () => {
                const cached = await caches.match(request, { ignoreSearch: true });
                if (cached) return cached;
                if (request.mode === 'navigate') {
                    const fallback = await caches.match('./index.html');
                    if (fallback) return fallback;
                }
                return new Response('오프라인 상태입니다. 연결을 확인한 뒤 다시 시도해 주세요.', {
                    status: 503,
                    statusText: 'Offline',
                    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
                });
            })
    );
});
