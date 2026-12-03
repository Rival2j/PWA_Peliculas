const API = 'https://pwa-peliculas.vercel.app/peliculas';

const $ = (id) => document.getElementById(id);

const form = $('movieForm');
const movieId = $('movieId');
const formTitle = $('formTitle');
const submitBtn = $('submitBtn');
const cancelBtn = $('cancelBtn');
const refreshBtn = $('refreshBtn');
const statusEl = $('status');
const countEl = $('count');
const moviesEl = $('movies');
const template = $('movieTemplate');

const fields = ['nombre', 'director', 'duracion', 'año', 'calificacion', 'imagen'];
const numericFields = ['duracion', 'año', 'calificacion'];

/* ===== Utilidades ===== */

function setStatus(message, type = '') {
  statusEl.textContent = message;
  statusEl.className = 'status ' + type;
}

// Hace la petición y lanza un error si el servidor responde mal
async function request(url, options) {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.mensaje || 'Ocurrió un error');
  return data;
}

/* ===== Formulario ===== */

function getPayload() {
  const payload = {};
  for (const field of fields) {
    const value = $(field).value.trim();
    payload[field] = numericFields.includes(field) ? Number(value) : value;
  }
  return payload;
}

// Cambia el formulario entre "Nueva película" y "Editar película"
function setMode(editing) {
  formTitle.textContent = editing ? 'Editar película' : 'Nueva película';
  submitBtn.textContent = editing ? 'Actualizar' : 'Guardar';
  cancelBtn.classList.toggle('hidden', !editing);
}

function resetForm() {
  form.reset();
  movieId.value = '';
  setMode(false);
}

function fillForm(movie) {
  movieId.value = movie.id;
  for (const field of fields) $(field).value = movie[field] ?? '';
  setMode(true);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ===== Tarjetas ===== */

function movieCard(movie) {
  const card = template.content.firstElementChild.cloneNode(true);

  const img = card.querySelector('.poster');
  img.src = movie.imagen;
  img.alt = movie.nombre;
  img.onerror = () => { img.style.opacity = '0.25'; };

  card.querySelector('.title').textContent = movie.nombre;
  card.querySelector('.score').textContent = `★ ${movie.calificacion}`;
  card.querySelector('.meta').textContent = `${movie.año} · ${movie.duracion} min`;
  card.querySelector('.director').textContent = movie.director;

  card.querySelector('.edit-btn').onclick = () => fillForm(movie);
  card.querySelector('.delete-btn').onclick = () => removeMovie(movie.id);
  return card;
}

/* ===== Acciones con el servidor ===== */

async function loadMovies() {
  setStatus('Cargando...');
  try {
    const data = await request(API);
    const list = data.datos || [];

    countEl.textContent = `${list.length} película${list.length === 1 ? '' : 's'}`;
    moviesEl.replaceChildren();

    if (list.length === 0) {
      moviesEl.innerHTML = '<p class="empty">No hay películas.</p>';
    } else {
      list.forEach((movie) => moviesEl.appendChild(movieCard(movie)));
    }
    setStatus('');
  } catch {
    setStatus('No se pudo cargar la lista. Verifica que el servidor esté activo.', 'error');
  }
}

async function removeMovie(id) {
  if (!confirm('¿Eliminar esta película?')) return;
  try {
    const data = await request(`${API}/${id}`, { method: 'DELETE' });
    if (movieId.value === String(id)) resetForm();
    setStatus(data.mensaje || 'Película eliminada.', 'ok');
    loadMovies();
  } catch (err) {
    setStatus(err.message, 'error');
  }
}

async function saveMovie(e) {
  e.preventDefault();
  const id = movieId.value;

  setStatus(id ? 'Actualizando...' : 'Guardando...');
  try {
    const data = await request(id ? `${API}/${id}` : API, {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(getPayload()),
    });
    resetForm();
    setStatus(data.mensaje || 'Guardado.', 'ok');
    loadMovies();
  } catch (err) {
    setStatus(err.message, 'error');
  }
}

/* ===== Eventos ===== */

form.addEventListener('submit', saveMovie);
cancelBtn.addEventListener('click', resetForm);
refreshBtn.addEventListener('click', loadMovies);

loadMovies();
