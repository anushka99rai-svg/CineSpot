(async function () {
    if (!CS.requireLogin()) return;
    await CineAPI.ready();

    const { $, esc, params, poster, fmtDate, money, emptyState } = CS;
    const b = await CineAPI.getBooking(params.get('id') || '');
    const user = CineAPI.getCurrentUser();
    if (!b || (user && b.userEmail !== user.email)) {
        $('#ticketRoot').innerHTML = emptyState('fa-ticket', 'Ticket not found', 'We could not find this booking in your account.', '<a class="btn btn-primary" href="/bookings">View My Bookings</a>');
        return;
    }

    const m = CineAPI.getMovie(b.movieId) || { id: b.movieId, name: b.movieName || 'Movie', genre: [], releaseDate: '', rating: 0 };

    function qrSvg(seed) {
        const n = 25;
        let s = 5381;
        for (const c of seed) s = ((s * 33) ^ c.charCodeAt(0)) >>> 0;
        const rnd = () => {
            s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
            return s / 4294967296;
        };
        const finder = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([ox, oy]) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7 && (() => {
            const dx = x - ox;
            const dy = y - oy;
            return dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
        })());
        const reserved = (x, y) => [[0, 0], [n - 8, 0], [0, n - 8]].some(([ox, oy]) => x >= ox && x < ox + 8 && y >= oy && y < oy + 8);
        let r = '';
        for (let y = 0; y < n; y++) {
            for (let x = 0; x < n; x++) {
                if (reserved(x, y) ? finder(x, y) : rnd() > 0.52) {
                    r += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="currentColor"/>`;
                }
            }
        }
        return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="Ticket QR code">${r}</svg>`;
    }

    const ok = b.status === 'Confirmed';
    $('#ticketRoot').innerHTML = `<article class="ticket"><div class="ticket-main">
 <div class="ticket-head"><a class="logo" href="/"><i class="fa-solid fa-clapperboard"></i><span>Cine<b>Spot</b></span></a><span class="badge ${ok ? 'ok' : 'bad'}">${esc(b.status)}</span></div>
 <div class="ticket-body"><div class="ticket-thumb">${poster(m)}</div><div><h1 class="ticket-title">${esc(m.name)}</h1>
  <dl class="ticket-grid"><div><dt>Theatre</dt><dd>${esc(b.theatreName)}</dd></div><div><dt>Screen</dt><dd>Screen ${esc(b.screen)}</dd></div>
   <div><dt>Date</dt><dd>${esc(fmtDate(b.date))}</dd></div><div><dt>Showtime</dt><dd>${esc(b.time)}</dd></div>
   <div><dt>Seats</dt><dd>${esc(b.seats.join(', '))}</dd></div><div><dt>Tickets</dt><dd>${b.seats.length}</dd></div>
   <div><dt>Total paid</dt><dd class="gold">${money(b.total)}</dd></div><div><dt>Payment</dt><dd>${esc(b.paymentMethod || '—')}</dd></div></dl></div></div></div>
 <div class="ticket-stub"><div class="qr">${qrSvg(b.bookingId)}</div><div><small class="muted">Booking ID</small><div class="bid">${esc(b.bookingId)}</div></div><small class="muted">Show this QR at the theatre entrance</small></div></article>`;
    $('#ticketActions').hidden = false;
    $('#printBtn').onclick = () => window.print();
})();
