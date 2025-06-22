import { getStories, archiveStory, getArchivedStories } from '../model/storyModel.js';
import { storyListView } from '../view/storyListView.js';
import { StoryIDB } from '../utils/indexedDB.js';

export async function showStories(main) {
  main.innerHTML = '<p>Memuat cerita...</p>';

  try {
    let stories = await getStories();

    // Simpan ke IndexedDB
  //stories.forEach(story => StoryIDB.putStory(story)); // ✅ yang benar

    // Filter cerita yang sudah diarsipkan
    const archived = getArchivedStories();
    stories = stories.filter(story => !archived.includes(story.id));

    main.innerHTML = '';
    main.appendChild(storyListView(stories, {
  onArchive: async (id) => {
    await archiveStory(id);
    showStories(main);
  },
  onSave: async (story) => {
    await StoryIDB.putStory(story);
    alert('Cerita disimpan untuk offline!');
  }
}));
  } catch (e) {
    main.innerHTML = '<p>Gagal memuat cerita. Coba muat ulang.</p>';
  }
}
