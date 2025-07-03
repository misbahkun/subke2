import { sendPushNotification } from "../utils/helpers";

export function addStoryPresenter(main, { addStory, addStoryView }) {
  main.innerHTML = '';
  main.appendChild(addStoryView({
    onSubmit: async (data) => {
      try {
        await addStory(data);
        alert('Cerita berhasil ditambahkan!');

        await sendPushNotification({ message: "Cerita Anda berhasil ditambahkan." })

        location.hash = '#/stories';
      } catch (err) {
        alert(err.message);
      }
    }
  }));
}
