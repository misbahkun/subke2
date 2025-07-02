import { getAllStories, deleteStory } from '../utils/indexedDB.js';

export const showOfflineStories = async (main) => {
  const stories = await getAllStories();

  // Kosongkan konten dulu
  main.innerHTML = '<h2>Story Offline</h2>';

  // Bungkus semua cerita dalam satu container
  const container = document.createElement('div');
  container.classList.add('story-list');

  stories.forEach(story => {
    const card = document.createElement('div');
    card.className = 'story-card';
    card.innerHTML = `
      <h3>${story.name}</h3>
      <p>${story.description}</p>
      <button class="delete-btn">Hapus</button>
    `;

    // Tambahkan event listener langsung ke tombol
    const deleteBtn = card.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', async () => {
      const confirmDelete = confirm('Yakin ingin menghapus cerita ini?');
      if (!confirmDelete) return;

      try {
        await deleteStory(story.id);
        card.remove(); // Hapus elemen dari DOM langsung
      } catch (error) {
        console.error('Gagal menghapus cerita dari IndexedDB:', error);
        alert('Gagal menghapus cerita.');
      }
    });

    container.appendChild(card);
  });

  main.appendChild(container);
};
