import { openDB } from 'idb';

const dbPromise = openDB('cerita-db', 2, {
  upgrade(db) {
    if (!db.objectStoreNames.contains('stories')) {
      db.createObjectStore('stories', { keyPath: 'id' });
    }
  }
});

export const StoryIDB = {
  async putStory(story) {
    try {
      const db = await dbPromise;
      const existing = await db.get('stories', story.id);

      // Tandai cerita sebagai favorit
      const storyWithFlag = { ...story, isFavorite: true };

      if (!existing) {
        return db.put('stories', storyWithFlag);
      } else if (!existing.isFavorite) {
        // Update jika belum ditandai favorit sebelumnya
        return db.put('stories', storyWithFlag);
      } else {
        console.log(`Story dengan ID ${story.id} sudah difavoritkan.`);
      }
    } catch (error) {
      throw new Error(`Gagal menyimpan story: ${error.message}`);
    }
  },

  async getAllStories() {
    try {
      const db = await dbPromise;
      const allStories = await db.getAll('stories');
      // Hanya tampilkan yang difavoritkan
      return allStories.filter(story => story.isFavorite);
    } catch (error) {
      throw new Error(`Gagal mengambil semua story: ${error.message}`);
    }
  },

  async deleteStory(id) {
    try {
      const db = await dbPromise;
      await db.delete('stories', id);
      return true;
    } catch (error) {
      throw new Error(`Gagal hapus story ${error.message}`);
    }
  },

  async getStory(id) {
    try {
      const db = await dbPromise;
      return await db.get('stories', id);
    } catch (error) {
      throw new Error(`Gagal mengambil story: ${error.message}`);
    }
  }
};
