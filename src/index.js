import './style.css';
import { initRouter } from './router.js';
import { registerServiceWorker } from './utils/helpers.js';

window.addEventListener('DOMContentLoaded', async () => {
  await registerServiceWorker();
  initRouter();
});
