// 最低限のサービスワーカー(PWAインストール要件を満たすためのもの)
// オフラインキャッシュは行わず、常にネットワークから取得します。
self.addEventListener('install', () => {
  self.skipWaiting();
});
self.addEventListener('activate', () => {
  self.clients.claim();
});
self.addEventListener('fetch', () => {
  // no-op: ネットワークにそのまま流す
});
