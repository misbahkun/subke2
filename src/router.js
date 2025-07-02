import { storyPresenter } from './presenter/storyPresenter.js';
import { addStoryPresenter } from './presenter/addStoryPresenter.js';
import { loginPresenter } from './presenter/loginPresenter.js';
import { registerPresenter } from './presenter/registerPresenter.js';
import * as model from './model/storyModel.js';
import { storyListView } from './view/storyListView.js';
import { addStoryView } from './view/addStoryView.js';
import { loginView } from './view/loginView.js';
import { registerView } from './view/registerView.js';
import { offlinePresenter } from './presenter/offlinePresenter.js';

const routes = {
  '/stories': (main) => storyPresenter(main, {
    getStories: model.getStories,
    storyListView
  }),
  '/add': (main) => addStoryPresenter(main, {
    addStory: model.addStory,
    addStoryView
  }),
  '/login': (main) => loginPresenter(main, {
    login: model.login,
    loginView
  }),
  '/register': (main) => registerPresenter(main, {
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
  '/saved': (main) => offlinePresenter(main)
};

export function initRouter() {
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}

function handleRoute() {
  const hash = location.hash.replace('#', '') || '/stories';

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
