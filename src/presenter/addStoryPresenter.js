export function addStoryPresenter(main, { addStory, addStoryView }) {
  main.innerHTML = '';
  main.appendChild(addStoryView({
    onSubmit: async (data) => {
      try {
        await addStory(data);
        alert('Cerita berhasil ditambahkan!');

        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
          const registration = await navigator.serviceWorker.ready;
          registration.active.postMessage({
            type: 'MESSAGE',
            data: {
              title: 'Cerita',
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
