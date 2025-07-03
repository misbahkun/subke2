export function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isServiceWorkerAvailable() {
  return 'serviceWorker' in navigator;
}

export async function registerServiceWorker() {
  if (!isServiceWorkerAvailable()) {
    console.log('SW: API tidak didukung');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register('/service-worker.js');
    console.log('SW: Berhasil terpasang!', registration);
  } catch (error) {
    console.log('SW: Gagal memasang: ', error);
  }
}

export async function sendPushNotification({ message }) {
  if (!isServiceWorkerAvailable()) {
    console.log('SW: API tidak didukung');
    return;
  }

  const registration = await navigator.serviceWorker.ready;
  registration.active.postMessage({
    type: 'MESSAGE',
    data: {
      title: 'Cerita',
      body: message || "Cerita anda berhasil ditambahkan!",
      url: '/#/stories'
    }
  });
}