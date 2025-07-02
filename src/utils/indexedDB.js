import { openDB } from 'idb';

const dbPromise = openDB('cerita-db', 1, {
  upgrade(db) {
    if (!db.objectStoreNames.contains('stories')) {
      db.createObjectStore('stories', { keyPath: 'id' });
    }
  }
});

export const StoryIDB = {
  async putStory(story) {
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
  },

  async getAllStories() {
    const db = await dbPromise;
    const allStories = await db.getAll('stories');

    // Hanya tampilkan yang difavoritkan
    return allStories.filter(story => story.isFavorite);
  },

  async deleteStory(id) {
    const db = await dbPromise;
    return db.delete('stories', id);
  },

  async getStory(id) {
    const db = await dbPromise;
    return db.get('stories', id);
  }
};
