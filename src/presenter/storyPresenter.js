import { sendPushNotification } from '../utils/helpers.js';
import { StoryIDB } from '../utils/indexedDB.js';

export async function storyPresenter(main, { getStories, storyListView }) {
  main.innerHTML = '<p>Memuat cerita...</p>';

  try {
    let stories = await getStories();

    if (!stories || stories.length === 0) {
      main.innerHTML = '<p>Tidak ada cerita yang tersedia.</p>';
      return;
    }

    main.innerHTML = '';
    main.appendChild(storyListView(stories, {
      onDelete: async (id) => {
        await StoryIDB.deleteStory(id);
        alert('Cerita dihapus dari offline!');
        await sendPushNotification({ message: "Cerita Anda berhasil dihapus." })
      },
      onSave: async (story) => {
        await StoryIDB.putStory(story);
        alert('Cerita disimpan untuk offline!');
        await sendPushNotification({ message: "Cerita Anda berhasil disimpan." })
      }
    }));
  } catch (error) {
    main.innerHTML = `<p>Gagal memuat cerita: ${error.message}. Coba muat ulang.</p>`;
  }
}
