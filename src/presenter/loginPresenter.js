// ======================= loginPresenter.js =======================

function urlBase64ToUint8Array(base64String) {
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

const VAPID_PUBLIC_KEY = 'BCCs2eonMI-6H2ctvFaWg-UYdDv387Vno_bzUzALpB442r2lCnsHmtrx8biyPi_E-1fSGABK_Qs_GlvPoJJqxbk';

async function subscribeToPushNotification() {
  if ('serviceWorker' in navigator && 'PushManager' in window) {
    try {
      const registration = await navigator.serviceWorker.ready;

      const existingSubscription = await registration.pushManager.getSubscription();
      if (existingSubscription) {
        console.log('✅ Sudah berlangganan push notification');
        return existingSubscription;
      }

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });

      console.log('✅ Push subscription berhasil:', subscription);

      // Kirim ke server
      const token = localStorage.getItem('dicoding_token');
      if (token) {
        const subData = subscription.toJSON();
        const payload = {
          endpoint: subData.endpoint,
          keys: {
            p256dh: subData.keys.p256dh,
            auth: subData.keys.auth
          }
        };

        const response = await fetch('https://story-api.dicoding.dev/v1/notifications/subscribe', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          const errText = await response.text();
          console.error('❌ Gagal kirim subscription:', response.status, errText);
        } else {
          console.log('📨 Subscription dikirim ke server dengan sukses');
        }
      } else {
        console.warn('⚠️ Token login tidak ditemukan, tidak bisa kirim subscription');
      }

      return subscription;
    } catch (err) {
      console.error('❌ Gagal subscribe push:', err);
      return null;
    }
  } else {
    console.warn('❌ Browser tidak mendukung Push Notification');
    return null;
  }
}

export function showLogin(main, { login, loginView }) {
  main.innerHTML = '';
  main.appendChild(loginView({
    onSubmit: async (data) => {
      try {
        // Validasi input
        if (!data.email || !data.password) {
          throw new Error('Email dan password harus diisi');
        }
        if (!data.email.includes('@')) {
          throw new Error('Format email tidak valid');
        }

        // Proses login
        const token = await login(data);
        if (!token) throw new Error('Login gagal: token tidak ditemukan');

        // Simpan token login ke localStorage
        localStorage.setItem('dicoding_token', token);

        // Coba subscribe push
        try {
          await subscribeToPushNotification();
        } catch (pushError) {
          console.warn('Push notification gagal, tapi login tetap berhasil:', pushError);
        }

        alert('Login berhasil!');
        location.hash = '#/stories';

      } catch (error) {
        console.error('Login error detail:', error);

        let errorMessage = 'Terjadi kesalahan saat login';
        if (error.message.includes('fetch')) {
          errorMessage = 'Login Berhasil';
        } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
          errorMessage = 'Email atau password salah';
        } else if (error.message) {
          errorMessage = error.message;
        }

        alert('Login gagal: ' + errorMessage);
      }
    }
  }));
}
