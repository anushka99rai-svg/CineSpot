(async function () {
    if (!CS.requireLogin()) return;
    await CineAPI.ready();

    const { $, esc, poster, fmtDate, money, emptyState } = CS;
    const list = await CineAPI.getUserBookings();
    const box = $('#bookingList');
    const empty = $('#bookingEmpty');

    if (!list.length) {
        box.hidden = true;
        empty.hidden = false;
        empty.innerHTML = `<div style="padding:40px 0 70px">${emptyState('fa-ticket', 'No bookings yet', 'Your booked tickets will appear here.', '<a class="btn btn-primary" href="/movies">Book a Movie</a>')}</div>`;
        return;
    }

    empty.hidden = true;
    empty.innerHTML = '';
    box.hidden = false;
    box.innerHTML = list.map((b) => {
        const m = CineAPI.getMovie(b.movieId) || { id: b.movieId, name: b.movieName || 'Movie', genre: [], releaseDate: '' };
        return `<article class="booking-card"><div class="bk-poster">${poster(m)}</div><div><h3 class="bk-title">${esc(m.name)}</h3><p class="bk-id">${esc(b.bookingId)}</p>
  <div class="bk-meta"><span>Theatre: <b>${esc(b.theatreName)}</b></span><span>Screen: <b>${esc(b.screen)}</b></span><span>Date: <b>${esc(fmtDate(b.date))}</b></span><span>Showtime: <b>${esc(b.time)}</b></span><span>Seats: <b>${esc(b.seats.join(', '))}</b></span></div></div>
  <div class="bk-side"><span class="badge ${b.status === 'Confirmed' ? 'ok' : 'bad'}">${esc(b.status)}</span><span class="bk-amount">${money(b.total)}</span><a class="btn btn-primary btn-sm" href="/ticket?id=${encodeURIComponent(b.bookingId)}">View Ticket</a></div></article>`;
    }).join('');
})();
