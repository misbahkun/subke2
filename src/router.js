// Routing SPA berbasis hash dan View Transition API
import { showStories } from './presenter/storyPresenter.js';
import { showAddStory } from './presenter/addStoryPresenter.js';
import { showLogin } from './presenter/loginPresenter.js';
import { showRegister } from './presenter/registerPresenter.js';
import * as model from './model/storyModel.js';
import * as view from './view/storyListView.js';
import { addStoryView } from './view/addStoryView.js';
import { loginView } from './view/loginView.js';
import { registerView } from './view/registerView.js';
import { showOfflineStories } from './presenter/offlinePresenter.js';
import showListView from './view/storyListView.js';


const routes = {
  '/stories': (main) => showStories(main, {
    getStories: model.getStories,
    archiveStory: model.archiveStory,
    getArchivedStories: model.getArchivedStories,
    storyListView: view.storyListView
  }),
  '/add': (main) => showAddStory(main, {
    addStory: model.addStory,
    addStoryView
  }),
  '/login': (main) => showLogin(main, {
    login: model.login,
    loginView
  }),
  '/register': (main) => showRegister(main, {
    register: model.register,
    registerView
  }),
  '/offline': (main) => {
    main.innerHTML = `
      <div class="offline-container">
        <h2>Mode Offline</h2>
        <p>Anda sedang dalam mode offline. Beberapa fitur mungkin tidak tersedia.</p>
        <button onclick="location.hash = '#/stories'">Kembali ke Stories</button>
      </div>
    `;
  },
  '/saved': (main) => showOfflineStories(main)
};

export function initRouter() {
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

function handleRoute() {
  const hash = location.hash.replace('#', '') || '/stories';

  if (typeof window.__currentCleanup === 'function') {
    window.__currentCleanup();
    window.__currentCleanup = null;
  }

  const main = document.getElementById('main-content');
  if (!main) return;

  if (document.startViewTransition) {
    document.startViewTransition(() => renderRoute(hash, main));
  } else {
    main.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150 });
    setTimeout(() => {
      renderRoute(hash, main);
      main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
    }, 150);
  }
}

function renderRoute(hash, main) {
  try {
    const route = routes[hash] || routes['/stories'];
    route(main);
    setTimeout(() => main.focus(), 200);
  } catch (error) {
    console.error('Error rendering route:', error);
    main.innerHTML = `
      <div class="error-container">
        <h2>Terjadi Kesalahan</h2>
        <p>Maaf, terjadi kesalahan saat memuat halaman.</p>
        <button onclick="location.hash = '#/stories'">Kembali ke Beranda</button>
      </div>
    `;
  }
}

// ✅ PERBAIKAN: Simplified Service Worker Registration
window.notificationStatus = {
  supported: false,
  permission: 'default',
  subscribed: false,
  subscription: null
};

// ✅ Pastikan service worker ter-register dengan benar
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      // Register service worker dengan scope yang benar
      const registration = await navigator.serviceWorker.register('/service-worker.js', { 
        scope: '/' 
      });
      
      console.log('✅ SW registered:', registration);
      window.notificationStatus.supported = true;
      
      // Request notification permission langsung
      if ('Notification' in window && 'PushManager' in window) {
        const permission = await Notification.requestPermission();
        console.log('🔔 Notification permission:', permission);
        window.notificationStatus.permission = permission;
        
        if (permission === 'granted') {
          // Wait for service worker to be ready
          await waitForServiceWorkerReady(registration);
          // Initialize push notifications
          setTimeout(() => initializePushNotifications(registration), 1000);
        }
      }
    } catch (error) {
      console.error('❌ Service Worker registration failed:', error);
      showNotificationError('Service Worker gagal dimuat: ' + error.message);
    }
  });
}

async function waitForServiceWorkerReady(registration) {
  return new Promise((resolve) => {
    if (registration.active) {
      console.log('✅ Service Worker sudah aktif');
      return resolve(registration.active);
    }
    
    const serviceWorker = registration.installing || registration.waiting;
    if (serviceWorker) {
      serviceWorker.addEventListener('statechange', () => {
        if (serviceWorker.state === 'activated') {
          console.log('✅ Service Worker berhasil diaktifkan');
          resolve(serviceWorker);
        }
      });
    } else {
      // Fallback: tunggu 2 detik
      setTimeout(() => {
        console.log('⏰ Service Worker ready by timeout');
        resolve(registration.active);
      }, 2000);
    }
  });
}

async function initializePushNotifications(registration) {
  try {
    console.log('🚀 Initializing push notifications...');
    
    // Validasi browser support
    if (!('PushManager' in window)) {
      throw new Error('Browser tidak mendukung Push Manager');
    }
    if (!('Notification' in window)) {
      throw new Error('Browser tidak mendukung Notifications');
    }

    // Permission sudah dicek di atas, langsung subscribe
    const subscription = await subscribeToPush(registration);
    if (subscription) {
      console.log('✅ Push subscription berhasil:', subscription);
      window.notificationStatus.subscribed = true;
      window.notificationStatus.subscription = subscription;

      // Send to Dicoding server
      await sendSubscriptionToDicodingServer(subscription);
      
      // Test notification
      await testNotificationImmediately();
      
      // Add test button
      addTestNotificationButton();
    }
  } catch (error) {
    console.error('❌ Push Notification initialization failed:', error);
    showNotificationError(`Push Notification error: ${error.message}`);
  }
}

async function subscribeToPush(registration) {
  try {
    // Cek existing subscription
    const existingSubscription = await registration.pushManager.getSubscription();
    if (existingSubscription) {
      console.log('✅ Menggunakan subscription yang sudah ada');
      return existingSubscription;
    }

    // Create new subscription
    const vapidKey = 'BCCs2eonMI-6H2ctvFaWg-UYdDv387Vno_bzUzALpB442r21CnsHmtrx8biyPi_E-1fSGABK_Qs_GlvPoJJqxbk';
    const applicationServerKey = urlBase64ToUint8Array(vapidKey);
    
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: applicationServerKey
    });
    
    console.log('✅ New push subscription created');
    return subscription;
  } catch (error) {
    console.error('❌ Failed to subscribe to push:', error);
    throw error;
  }
}

async function sendSubscriptionToDicodingServer(subscription) {
  try {
    const token = localStorage.getItem('dicoding_token');
    if (!token) {
      console.warn('⚠️ Token login tidak ditemukan, skip send subscription');
      return;
    }

    const subscriptionObject = subscription.toJSON();
    const { endpoint, keys } = subscriptionObject;
    
    if (!endpoint || !keys?.p256dh || !keys?.auth) {
      console.warn('❌ Subscription object tidak lengkap:', subscriptionObject);
      throw new Error('Subscription object tidak lengkap');
    }

    const payload = {
      endpoint,
      keys: {
        p256dh: keys.p256dh,
        auth: keys.auth,
      }
    };

    console.log('📤 Sending subscription to Dicoding server...');
    const response = await fetch('https://story-api.dicoding.dev/v1/notifications/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    console.log('✅ Subscription berhasil dikirim ke Dicoding server');
  } catch (error) {
    console.error('❌ Failed to send subscription to server:', error);
    // Don't throw here, just log the error
  }
}

async function testNotificationImmediately() {
  try {
    if (Notification.permission !== 'granted') {
      console.warn('⚠️ Notification permission not granted, skipping test');
      return;
    }

    const notification = new Notification('✅ Push Notifications Aktif!', {
      body: 'Push Notifications berhasil diaktifkan dan siap digunakan!',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/badge-72x72.png',
      tag: 'test-notification',
      requireInteraction: false
    });

    notification.onclick = () => {
      notification.close();
      window.focus();
    };

    // Auto close after 5 seconds
    setTimeout(() => {
      notification.close();
    }, 5000);

    console.log('✅ Test notification sent');
  } catch (error) {
    console.error('❌ Failed to send test notification:', error);
  }
}

function addTestNotificationButton() {
  // Remove existing button if any
  const existingBtn = document.getElementById('test-notification-btn');
  if (existingBtn) {
    existingBtn.remove();
  }

  const button = document.createElement('button');
  button.id = 'test-notification-btn';
  button.innerHTML = '🔔 Test Notifikasi';
  button.style.cssText = `
    position: fixed;
    top: 10px;
    right: 10px;
    z-index: 9999;
    padding: 10px 15px;
    background: #007bff;
    color: white;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    font-size: 14px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.2);
  `;
  
  button.onclick = () => {
    if (Notification.permission === 'granted') {
      new Notification('🧪 Test Manual', {
        body: 'Ini adalah test notification manual dari button',
        icon: '/icons/icon-192x192.png',
        tag: 'manual-test'
      });
    } else {
      alert('Permission untuk notifikasi belum diberikan!');
    }
  };
  
  document.body.appendChild(button);
  console.log('✅ Test notification button added');
}

function showNotificationError(message) {
  const errorElement = document.createElement('div');
  errorElement.style.cssText = `
    position: fixed;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    background: #ff4444;
    color: white;
    padding: 15px 20px;
    border-radius: 5px;
    z-index: 10000;
    max-width: 400px;
    text-align: center;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  `;
  errorElement.innerHTML = `
    <strong>⚠️ Error:</strong> ${message}
    <br><small>Cek console untuk detail lebih lanjut</small>
  `;
  
  document.body.appendChild(errorElement);
  
  // Auto remove after 8 seconds
  setTimeout(() => {
    if (errorElement && errorElement.parentNode) {
      errorElement.remove();
    }
  }, 8000);
}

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