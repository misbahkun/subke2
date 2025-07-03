export function storyListView(stories, { onDelete, onSave } = {}) {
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
        <button class="delete-btn" aria-label="Hapus cerita">🗑 Hapus</button>
        <button class="favorite-btn" aria-label="Simpan offline">❤ Simpan</button>
      </div>
    `;

    section.appendChild(card);

    // Tampilkan peta
    setTimeout(() => renderMap(mapId, story.lat, story.lon, story.name, story.description), 0);

    // Tombol hapus
    const deleteBtn = card.querySelector('.delete-btn');
    deleteBtn.onclick = async () => {
      if (confirm('Hapus cerita ini?')) {
        try {
          await onDelete(story.id)
        } catch (error) {
          console.error("Gagal menghapus cerita dari offline", error)
          alert("Gagal menghapus cerita dari offline")
        }
      }
    };

    // Tombol favorit/simpan
    const favoriteBtn = card.querySelector('.favorite-btn');
    favoriteBtn.onclick = async () => {
      try {
        await onSave(story);
      } catch (error) {
        console.error('Gagal menyimpan ke offline:', error);
        alert('Gagal menyimpan cerita ke offline.');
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
