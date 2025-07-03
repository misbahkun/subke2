import CONFIG from "../config";

export async function getStories() {
  const token = localStorage.getItem('dicoding_token');
  if (!token) throw new Error('Token tidak ditemukan');

  const response = await fetch(`${CONFIG.BASE_URL}/stories`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  if (!response.ok) throw new Error('Gagal fetch');
  const data = await response.json();
  return data.listStory;
}

export async function addStory({ description, photo, lat, lon }) {
  const token = localStorage.getItem('dicoding_token');
  if (!token) throw new Error('Token tidak ditemukan');

  const formData = new FormData();
  formData.append('description', description);
  formData.append('photo', photo);
  formData.append('lat', lat);
  formData.append('lon', lon);

  const response = await fetch(`${CONFIG.BASE_URL}/stories`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData,
  });

  if (!response.ok) throw new Error('Gagal tambah cerita');
  return response.json();
}

export async function login({ email, password }) {
  const response = await fetch(`${CONFIG.BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Login gagal');

  const token = data.loginResult.token;
  localStorage.setItem('dicoding_token', token);
  return token;
}

export async function register({ name, email, password }) {
  const response = await fetch(`${CONFIG.BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Registrasi gagal');
  return data;
}

export async function subscribeNotification({ endpoint, keys: { p256dh, auth } }) {
  const token = localStorage.getItem('dicoding_token');
  if (!token) throw new Error('Token tidak ditemukan');

  const response = await fetch(`${CONFIG.BASE_URL}/notifications/subscribe`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ endpoint, keys: { p256dh, auth } })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Gagal subscribe: ${response.status} - ${error.message}`);
  }

  return response.json();
}