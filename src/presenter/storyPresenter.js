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
        try {
          await StoryIDB.deleteStory(id);
          await sendPushNotification({ message: "Cerita Anda berhasil dihapus." })
        } catch (error) {
          console.error("Gagal menghapus cerita dari offline", error)
          await sendPushNotification({ message: `${error.message}` })
        }
      },
      onSave: async (story) => {
        try {
          await StoryIDB.putStory(story);
          await sendPushNotification({ message: "Cerita Anda berhasil disimpan." });
        } catch (error) {
          console.error("Gagal menyimpan cerita ke offline", error);
          await sendPushNotification({ message: `${error.message}` });
        }
      }
    }));
  } catch (error) {
    main.innerHTML = `<p>Gagal memuat cerita: ${error.message}. Coba muat ulang.</p>`;
  }
}
