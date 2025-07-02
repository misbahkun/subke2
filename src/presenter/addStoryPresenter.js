export function addStoryPresenter(main, { addStory, addStoryView }) {
  main.innerHTML = '';
  main.appendChild(addStoryView({
    onSubmit: async (data) => {
      try {
        await addStory(data);
        alert('Cerita berhasil ditambahkan!');

        // 🔔 Kirim push manual ke service worker
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
          const registration = await navigator.serviceWorker.ready;
          registration.active.postMessage({
            type: 'NEW_STORY_PUSH',
            data: {
              title: '🎉 Cerita Baru!',
              body: 'Cerita Anda berhasil ditambahkan.',
              url: '/#/stories'
            }
          });
        }

        location.hash = '#/stories';
      } catch (err) {
        alert(err.message);
      }
    }
  }));
}
