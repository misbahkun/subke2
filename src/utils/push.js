import CONFIG from '../config';
import { subscribeNotification } from '../model/storyModel';
import { urlBase64ToUint8Array } from './helpers';

export function isNotificationAvailable() {
  return 'Notification' in window;
}

export function isNotificationGranted() {
  console.log('Izin notifikasi sudah diberikan.');
  return Notification.permission === 'granted';
}


export async function requestNotificationPermission() {
  if (!isNotificationAvailable()) {
    console.error('Notification API unsupported.');
    return false;
  }

  if (isNotificationGranted()) {
    return true;
  }

  const status = await Notification.requestPermission();

  if (status === 'denied') {
    alert('Izin notifikasi ditolak.');
    return false;
  }

  if (status === 'default') {
    alert('Izin notifikasi ditutup atau diabaikan.');
    return false;
  }

  alert('Izin notifikasi disetujui.');

  return true;
}

export async function subscribeToPushNotification() {
  if (!(await requestNotificationPermission())) {
    return;
  }

  try {
    const registration = await navigator.serviceWorker.ready;

    const existingSubscription = await registration.pushManager.getSubscription();
    if (existingSubscription) {
      console.log('✅ Sudah berlangganan push notification');
      return existingSubscription;
    }

    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(CONFIG.VAPID_PUBLIC_KEY),
    });

    console.log('✅ Push subscription berhasil:', subscription);

    const { endpoint, keys } = subscription.toJSON();

    console.log('Endpoint:', endpoint);
    console.log('Keys:', keys);

    await subscribeNotification({
      endpoint,
      keys: {
        p256dh: keys.p256dh,
        auth: keys.auth,
      },
    });

    alert("Berhasil berlangganan notifikasi push!");
  } catch (error) {
    console.error('❌ Gagal subscribe push:', error);
    return null;
  }
}