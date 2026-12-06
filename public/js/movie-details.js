(async function () {
    const { $, esc, params, poster, fmtDate, movieCard, emptyState, isNow, bookUrl } = CS;
    await CineAPI.ready();

    const root = $('#detailsRoot');
    const movieId = root.dataset.movieId || params.get('id') || location.pathname.split('/').pop() || '';
    const m = CineAPI.getMovie(decodeURIComponent(movieId));

    if (!m) {
        root.innerHTML = `<div class="container section">${emptyState('fa-circle-question', 'Movie not found', 'This movie does not exist or was removed.', '<a class="btn btn-primary" href="/movies">Browse Movies</a>')}</div>`;
        return;
    }

    document.title = m.name + ' | CineSpot';
    const now = isNow(m);
    root.innerHTML = `<section class="details-hero"><div class="container">
 <p class="breadcrumb"><a href="/">Home</a> / <a href="/movies">Movies</a> / ${esc(m.name)}</p>
 <div class="details-grid"><div class="details-poster">${poster(m)}</div>
 <div class="details-info"><span class="badge ${now ? 'ok' : 'gold'}">${esc(m.status || 'Now Showing')}</span>
  <h1>${esc(m.name)}</h1>
  <div class="details-rating"><i class="fa-solid fa-star"></i> ${Number(m.rating).toFixed(1)} <small>/ 10</small></div>
  <div class="chips">${m.genre.map((g) => `<span class="chip">${esc(g)}</span>`).join('')}</div>
  <p class="details-desc">${esc(m.description || 'No description available.')}</p>
  <dl class="info-list">
   <div><dt>Language</dt><dd>${esc(m.language)}</dd></div><div><dt>Duration</dt><dd>${esc(m.duration)}</dd></div>
   <div><dt>Release date</dt><dd>${esc(fmtDate(m.releaseDate))}</dd></div><div><dt>Director</dt><dd>${esc(m.director || 'Not available')}</dd></div>
   <div class="wide"><dt>Cast</dt><dd>${esc((m.cast || []).join(', ') || 'Not available')}</dd></div></dl>
  <div class="hero-actions">${now ? `<a class="btn btn-primary btn-lg" href="${bookUrl(m)}"><i class="fa-solid fa-ticket"></i> Book Tickets</a>`
        : '<button class="btn btn-lg" disabled><i class="fa-regular fa-clock"></i> Coming Soon — booking opens on release</button>'}
   <a class="btn btn-outline btn-lg" href="/movies">Back to Movies</a></div></div></div></div></section>`;

    const rel = CineAPI.getMovies().filter((x) => x.id !== m.id && x.genre.some((g) => m.genre.includes(g))).sort((a, b) => b.rating - a.rating).slice(0, 4);
    if (rel.length) {
        $('#relatedGrid').innerHTML = rel.map(movieCard).join('');
        $('#relatedSection').hidden = false;
    }
})();
