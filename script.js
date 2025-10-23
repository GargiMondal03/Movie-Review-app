
const sampleMovies = [
  {
    id: 'm1',
    title: 'Starlight Echoes',
    year: 2023,
    genre: 'Sci-Fi / Drama',
    poster: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=7a6e7ebcd7a2a12d2d6f0f0f09a4e2b8'
  },
  {
    id: 'm2',
    title: 'Midnight Groove',
    year: 2021,
    genre: 'Music / Romance',
    poster: 'https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=7b2f3f2b8c1d8b3c6f8bd6e839b9d8a0'
  },
  {
    id: 'm3',
    title: 'The Last Lighthouse',
    year: 2019,
    genre: 'Mystery / Thriller',
    poster: 'https://images.unsplash.com/photo-1502209524168-acea9368fdf4?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=5f1e0a8e37c10f3a7c8d1c567c3d7c14'
  },
  {
    id: 'm4',
    title: 'Orbit of Memory',
    year: 2024,
    genre: 'Documentary',
    poster: 'https://images.unsplash.com/photo-1509736925099-4f29d9b9d1a7?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=11b3c6e04b72b6b1a879e6f83a8c7a5f'
  }
];


const LS_KEY = 'movie_reviews_v1';


function loadData() {
  const raw = localStorage.getItem(LS_KEY);
  if (!raw) {
    // initialize structure: ratings array and comments array per movie
    const init = {};
    sampleMovies.forEach(m => {
      init[m.id] = { ratings: [], comments: [] };
    });
    localStorage.setItem(LS_KEY, JSON.stringify(init));
    return init;
  }
  try { return JSON.parse(raw); } catch(e) { console.error('corrupt storage'); localStorage.removeItem(LS_KEY); return loadData(); }
}

function saveData(data){
  localStorage.setItem(LS_KEY, JSON.stringify(data));
}

const dataStore = loadData();
const moviesGrid = document.getElementById('moviesGrid');

function renderMovies(){
  moviesGrid.innerHTML = '';
  sampleMovies.forEach(movie => {
    const state = dataStore[movie.id] || { ratings: [], comments: [] };
    const avg = state.ratings.length ? (state.ratings.reduce((s,v) => s+v,0) / state.ratings.length) : 0;
    const avgText = state.ratings.length ? (avg.toFixed(1) + ' / 5') : 'Not rated';

    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <img class="poster" src="${movie.poster}" alt="Poster of ${escapeHtml(movie.title)}" loading="lazy" />
      <div class="card-body">
        <div class="title-row">
          <div>
            <h3 class="movie-title">${escapeHtml(movie.title)}</h3>
            <div class="meta">${movie.genre} · ${movie.year}</div>
          </div>
          <div class="controls">
            <button class="small-btn" data-id="${movie.id}" data-action="clear">Clear</button>
          </div>
        </div>

        <div class="rating-row">
          <div class="stars" role="radiogroup" aria-label="Rate ${escapeHtml(movie.title)}">
            ${[1,2,3,4,5].map(n => `<span class="star" data-id="${movie.id}" data-value="${n}" role="radio" aria-checked="false" title="${n} star">${starChar(n)}</span>`).join('')}
          </div>
          <div class="avg-score" aria-live="polite">${avgText}</div>
        </div>

        <div class="comments" data-movie="${movie.id}">
          ${state.comments.length ? state.comments.map(c => `<div class="comment">${escapeHtml(c)}</div>`).join('') : `<div class="no-comments">No comments yet. Be the first!</div>`}
        </div>

        <form class="comment-form" data-movie="${movie.id}" onsubmit="return false;">
          <input type="text" name="comment" placeholder="Write a comment..." aria-label="Write a comment for ${escapeHtml(movie.title)}" />
          <button type="submit">Add</button>
        </form>
      </div>
    `;

    moviesGrid.appendChild(card);
  });


  attachEvents();
}


function escapeHtml(s = ''){
  return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}


function starChar(n){ return '★'; }


function attachEvents(){
  
  document.querySelectorAll('.star').forEach(st => {
    const movieId = st.dataset.id;
    const val = Number(st.dataset.value);

    st.addEventListener('mouseenter', () => highlightStars(movieId, val));
    st.addEventListener('mouseleave', () => resetStarsDisplay(movieId));
    st.addEventListener('click', () => {
      addRating(movieId, val);
    });
  });

 
  document.querySelectorAll('.comment-form').forEach(form => {
    form.addEventListener('submit', (e) => {
      const id = form.dataset.movie;
      const input = form.querySelector('input[name="comment"]');
      const text = (input.value || '').trim();
      if (!text) return;
      addComment(id, text);
      input.value = '';
    });
  });

 
  document.querySelectorAll('.small-btn[data-action="clear"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      if (!confirm('Clear ratings and comments for this movie?')) return;
      dataStore[id] = { ratings: [], comments: [] };
      saveData(dataStore);
      renderMovies();
    });
  });

  
  document.querySelectorAll('.card').forEach(card => {
    const movieId = card.querySelector('.comment-form').dataset.movie;
    resetStarsDisplay(movieId);
  });
}


function highlightStars(movieId, value){
  document.querySelectorAll(`.star[data-id="${movieId}"]`).forEach(s => {
    const v = Number(s.dataset.value);
    if (v <= value) s.classList.add('filled'); else s.classList.remove('filled');
  });
}


function resetStarsDisplay(movieId){
  const state = dataStore[movieId] || { ratings: [] };
  const avg = state.ratings.length ? (state.ratings.reduce((s,v) => s+v,0) / state.ratings.length) : 0;

  const threshold = Math.round(avg);
  document.querySelectorAll(`.star[data-id="${movieId}"]`).forEach(s => {
    const v = Number(s.dataset.value);
    if (threshold && v <= threshold) s.classList.add('filled'); else s.classList.remove('filled');
  });

 
  const card = document.querySelector(`.comment-form[data-movie="${movieId}"]`)?.closest('.card');
  if (card){
    const avgEl = card.querySelector('.avg-score');
    avgEl.textContent = state.ratings.length ? ( (avg).toFixed(1) + ' / 5 (' + state.ratings.length + ' vote' + (state.ratings.length>1?'s':'') + ')' ) : 'Not rated';
  }
}


function addRating(movieId, value){
  if (!dataStore[movieId]) dataStore[movieId] = {ratings:[], comments:[]};
  dataStore[movieId].ratings.push(Number(value));
  saveData(dataStore);
  resetStarsDisplay(movieId);
}


function addComment(movieId, text){
  if (!dataStore[movieId]) dataStore[movieId] = {ratings:[], comments:[]};
  dataStore[movieId].comments.unshift(text); // newest first
  saveData(dataStore);
  
  const commentsContainer = document.querySelector(`.comments[data-movie="${movieId}"]`);
  if (commentsContainer){
    commentsContainer.innerHTML = dataStore[movieId].comments.map(c => `<div class="comment">${escapeHtml(c)}</div>`).join('');
  }
 
}


renderMovies();
