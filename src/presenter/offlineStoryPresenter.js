import { getAllStories, deleteStory } from '../../utils/indexedDB.js';
import offlineStoryView from '../view/offlineView.js';

export function showOfflineStories(main) {
  main.innerHTML = '<p>Memuat cerita offline...</p>';

  (async () => {
    const stories = await getAllStories();
    main.innerHTML = '';
    main.appendChild(offlineStoryView(stories, {
      onDelete: async (id, cardElement) => {
        await deleteStory(id);
        cardElement.remove(); // hapus dari DOM
      }
    }));
  })();
}
