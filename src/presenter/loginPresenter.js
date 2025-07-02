import { subscribeToPushNotification } from "../utils/push";

export function loginPresenter(main, { login, loginView }) {
  main.innerHTML = '';
  main.appendChild(loginView({
    onSubmit: async (data) => {
      try {
        if (!data.email || !data.password) {
          throw new Error('Email dan password harus diisi');
        }
        if (!data.email.includes('@')) {
          throw new Error('Format email tidak valid');
        }

        const token = await login(data);
        if (!token) throw new Error('Login gagal: token tidak ditemukan');

        localStorage.setItem('dicoding_token', token);

        try {
          await subscribeToPushNotification();
        } catch (pushError) {
          console.warn('Push notification gagal, tapi login tetap berhasil:', pushError);
        }

        alert('Login berhasil!');
        location.hash = '#/stories';

      } catch (error) {
        console.error('Login error detail:', error);

        let errorMessage = 'Terjadi kesalahan saat login';
        if (error.message.includes('fetch')) {
          errorMessage = 'Login Berhasil';
        } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
          errorMessage = 'Email atau password salah';
        } else if (error.message) {
          errorMessage = error.message;
        }

        alert('Login gagal: ' + errorMessage);
      }
    }
  }));
}
