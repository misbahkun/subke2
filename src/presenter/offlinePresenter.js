import { StoryIDB } from '../utils/indexedDB.js';
import { storyListView } from '../view/storyListView.js';

export async function showOfflineStories(main) {
  main.innerHTML = '<p>Memuat cerita offline...</p>';

  const stories = await StoryIDB.getAllStories();

  main.innerHTML = '';
  main.appendChild(storyListView(stories, {
    onDelete: async (id) => {
      await StoryIDB.deleteStory(id);
      showOfflineStories(main); // Refresh setelah hapus
    }
  }));
}

