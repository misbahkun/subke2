import { StoryIDB } from '../utils/indexedDB.js'; // Pastikan path benar

export function storyListView(stories, { onArchive, onSave } = {}) {
  const section = document.createElement('section');
  section.className = 'story-list';
  section.setAttribute('aria-label', 'Daftar Cerita');

  stories.forEach(story => {
    const card = document.createElement('article');
    card.className = 'story-card';

    const mapId = `map-${story.id}`;
    const photo = story.photoUrl || 'fallback.jpg'; // fallback foto default

    card.innerHTML = `
      <img src="${photo}" alt="Foto cerita oleh ${story.name}" loading="lazy">
      <h2><i class="fa-solid fa-user"></i> ${story.name}</h2>
      <p>${story.description}</p>
      <p><i class="fa-solid fa-calendar"></i> <strong>Tanggal:</strong> ${new Date(story.createdAt).toLocaleString()}</p>
      <div><i class="fa-solid fa-map-marker-alt"></i> Lokasi:</div>
      <div class="story-map" id="${mapId}" style="height:220px;"></div>
      <div class="story-actions">
        <button class="archive-btn" aria-label="Arsipkan cerita">🗑 Hapus</button>
        <button class="favorite-btn" aria-label="Simpan offline">❤ Simpan</button>
      </div>
    `;

    section.appendChild(card);

    // Tampilkan peta
    setTimeout(() => renderMap(mapId, story.lat, story.lon, story.name, story.description), 0);

    // Tombol arsip
    const archiveBtn = card.querySelector('.archive-btn');
    archiveBtn.onclick = () => {
      if (onArchive && confirm('Hapus cerita ini?')) {
        onArchive(story.id);
      }
    };

    // Tombol favorit/simpan
    const favoriteBtn = card.querySelector('.favorite-btn');
    favoriteBtn.onclick = async () => {
      try {
        if (onSave) {
          await onSave(story); // Gunakan handler dari luar jika tersedia
        } else {
          await StoryIDB.putStory(story); // fallback default
        }

        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
          navigator.serviceWorker.controller.postMessage({
            type: 'NEW_STORY_PUSH',
            data: {
              title: 'Cerita difavoritkan!',
              body: `Cerita oleh ${story.name} telah disimpan ke offline.`,
              url: '/#/saved'
            }
          });
        }

        alert('Cerita berhasil disimpan untuk offline!');
      } catch (err) {
        console.error('Gagal menyimpan ke offline:', err);
        alert('Gagal menyimpan cerita.');
      }
    };
  });

  return section;
}

// Fungsi render peta
function renderMap(id, lat, lon, name, desc) {
  if (!lat || !lon) return;

  const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap'
  });

  const map = L.map(id, {
    zoomControl: false,
    attributionControl: false,
    layers: [osm]
  }).setView([lat, lon], 13);

  const marker = L.marker([lat, lon]).addTo(map);
  marker.bindPopup(`<b>${name}</b><br>${desc}`);
  setTimeout(() => map.invalidateSize(), 200);
}
