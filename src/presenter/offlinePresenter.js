import { StoryIDB } from '../utils/indexedDB.js';
import { storyListView } from '../view/storyListView.js';

export async function offlinePresenter(main) {
  main.innerHTML = '<p>Memuat cerita offline...</p>';

  const stories = await StoryIDB.getAllStories();

  main.innerHTML = '';
  main.appendChild(storyListView(stories, {
    onDelete: async (id) => {
      await StoryIDB.deleteStory(id);
      offlinePresenter(main);
    }
  }));
}

