const API = '/peliculas';

const form = document.getElementById('movieForm');
const moviesEl = document.getElementById('movies');
const template = document.getElementById('movieTemplate');
const statusEl = document.getElementById('status');
const countEl = document.getElementById('count');
const formTitle = document.getElementById('formTitle');
const formHint = document.getElementById('formHint');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const refreshBtn = document.getElementById('refreshBtn');
const movieId = document.getElementById('movieId');

const fields = ['nombre', 'director', 'duracion', 'imagen', 'año', 'calificacion'];

function setStatus(message, type = '') {
  statusEl.textContent = message;
  statusEl.className = `status ${type}`.trim();
}

function getPayload() {
  return {
    nombre: document.getElementById('nombre').value.trim(),
    director: document.getElementById('director').value.trim(),
    duracion: Number(document.getElementById('duracion').value),
    imagen: document.getElementById('imagen').value.trim(),
    año: Number(document.getElementById('año').value),
    calificacion: Number(document.getElementById('calificacion').value),
  };
}

function resetForm() {
  form.reset();
  movieId.value = '';
  formTitle.textContent = 'Nueva película';
  formHint.textContent = 'Completa los campos y guarda.';
  submitBtn.textContent = 'Guardar';
  cancelBtn.classList.add('hidden');
}

function fillForm(movie) {
  movieId.value = movie.id;
  for (const field of fields) document.getElementById(field).value = movie[field] ?? '';
  formTitle.textContent = 'Editar película';
  formHint.textContent = `Editando: ${movie.nombre}`;
  submitBtn.textContent = 'Actualizar';
  cancelBtn.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function movieCard(movie) {
  const node = template.content.firstElementChild.cloneNode(true);
  const img = node.querySelector('.poster');
  img.src = movie.imagen;
  img.alt = movie.nombre;
  img.onerror = () => { img.style.opacity = '0.25'; };

  node.querySelector('.title').textContent = movie.nombre;
  node.querySelector('.score').textContent = `★ ${movie.calificacion}`;
  node.querySelector('.meta').textContent = `${movie.año} · ${movie.duracion} min`;
  node.querySelector('.director').textContent = movie.director;

  node.querySelector('.edit-btn').addEventListener('click', () => fillForm(movie));
  node.querySelector('.delete-btn').addEventListener('click', () => removeMovie(movie.id));
  return node;
}

async function loadMovies() {
  setStatus('Cargando...');
  try {
    const res = await fetch(API);
    const data = await res.json();
    const list = data.datos || [];
    moviesEl.innerHTML = '';
    countEl.textContent = `${list.length} película${list.length === 1 ? '' : 's'}`;

    if (!list.length) {
      const empty = document.createElement('p');
      empty.className = 'empty';
      empty.textContent = 'No hay películas.';
      moviesEl.appendChild(empty);
    } else {
      for (const movie of list) moviesEl.appendChild(movieCard(movie));
    }
    setStatus('');
  } catch (err) {
    setStatus('No se pudo cargar la lista. Verifica que el servidor esté activo.', 'error');
  }
}

async function removeMovie(id) {
  if (!confirm('¿Eliminar esta película?')) return;
  try {
    const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.mensaje || 'Error al eliminar');
    if (String(movieId.value) === String(id)) resetForm();
    setStatus(data.mensaje || 'Película eliminada.', 'ok');
    await loadMovies();
  } catch (err) {
    setStatus(err.message, 'error');
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = movieId.value;
  const payload = getPayload();
  const url = id ? `${API}/${id}` : API;
  const method = id ? 'PUT' : 'POST';

  setStatus(id ? 'Actualizando...' : 'Guardando...');
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.mensaje || 'Error al guardar');
    setStatus(data.mensaje || 'Guardado.', 'ok');
    resetForm();
    await loadMovies();
  } catch (err) {
    setStatus(err.message, 'error');
  }
});

cancelBtn.addEventListener('click', resetForm);
refreshBtn.addEventListener('click', loadMovies);

loadMovies();
