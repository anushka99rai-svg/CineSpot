(async function () {
    if (!CS.requireLogin()) return;
    await CineAPI.ready();

    const { $, $$, esc, params, poster, fmtDate, emptyState, isNow } = CS;
    const m = CineAPI.getMovie(params.get('movie') || '');
    if (!m || !isNow(m)) {
        $('#flowLayout').hidden = true;
        $('#flowError').innerHTML = emptyState('fa-ticket', m ? 'Booking not open yet' : 'Movie not found', m ? `${m.name} is coming soon. Booking opens on release.` : 'Please choose a movie to book.', '<a class="btn btn-primary" href="/movies">Browse Movies</a>');
        return;
    }

    const theatres = CineAPI.getTheatres();
    const dates = Array.from({ length: 7 }, (_, i) => CineAPI.dateISO(i));
    const sel = { theatreId: null, date: dates[0], time: null };
    let showtimes = [];

    const isPast = (date, time) => {
        if (date !== CineAPI.dateISO(0)) return false;
        const n = new Date();
        return CineAPI.mins(time) <= n.getHours() * 60 + n.getMinutes();
    };

    function drawTheatres() {
        $('#theatreList').innerHTML = theatres.length ? theatres.map((t) => `<button type="button" class="theatre-opt ${sel.theatreId === t.id ? 'selected' : ''}" data-id="${esc(t.id)}"><strong>${esc(t.name)}</strong><small><i class="fa-solid fa-location-dot"></i> ${esc(t.location)} · ${t.screens} screens</small></button>`).join('')
            : '<p class="hint">No theatres available right now.</p>';
        $$('.theatre-opt').forEach((b) => b.onclick = async () => {
            sel.theatreId = b.dataset.id;
            sel.time = null;
            await loadAndDrawTimes();
        });
    }

    function drawDates() {
        $('#dateList').innerHTML = dates.map((d) => `<button type="button" class="date-opt ${sel.date === d ? 'selected' : ''}" data-d="${d}"><small>${fmtDate(d, { weekday: 'short' })}</small><b>${fmtDate(d, { day: 'numeric' })}</b><small>${fmtDate(d, { month: 'short' })}</small></button>`).join('');
        $$('.date-opt').forEach((b) => b.onclick = async () => {
            sel.date = b.dataset.d;
            sel.time = null;
            await loadAndDrawTimes();
        });
    }

    async function loadAndDrawTimes() {
        drawTheatres();
        drawDates();
        if (!sel.theatreId) {
            showtimes = [];
            $('#timeList').innerHTML = '<p class="hint">Select a theatre to see showtimes.</p>';
            drawSummary();
            return;
        }
        showtimes = await CineAPI.getShowtimes(m.id, sel.theatreId, sel.date);
        $('#timeList').innerHTML = showtimes.map((s) => `<button type="button" class="time-opt ${sel.time === s.time ? 'selected' : ''}" data-t="${esc(s.time)}" ${isPast(sel.date, s.time) ? 'disabled' : ''}>${esc(s.time)}<small>Screen ${s.screen}</small></button>`).join('');
        $$('.time-opt').forEach((b) => b.onclick = () => {
            sel.time = b.dataset.t;
            drawTimesSelection();
            drawSummary();
        });
        drawSummary();
    }

    function drawTimesSelection() {
        $$('.time-opt').forEach((b) => b.classList.toggle('selected', b.dataset.t === sel.time));
    }

    function currentShow() {
        return sel.theatreId && sel.time ? showtimes.find((s) => s.time === sel.time) || null : null;
    }

    function drawSummary() {
        const t = theatres.find((x) => x.id === sel.theatreId);
        const sh = currentShow();
        $('#summaryBox').innerHTML = `<div class="sum-movie"><div class="thumb">${poster(m)}</div><div><h3>${esc(m.name)}</h3><p class="meta">${esc(m.genre.join(', '))}</p><p class="meta">${esc(m.duration)} • <span class="gold"><i class="fa-solid fa-star"></i> ${m.rating.toFixed(1)}</span></p></div></div>
  <div class="sum-row"><span>Theatre</span><b>${t ? esc(t.name) : '—'}</b></div><div class="sum-row"><span>Date</span><b>${esc(fmtDate(sel.date))}</b></div>
  <div class="sum-row"><span>Showtime</span><b>${sel.time ? esc(sel.time) : '—'}</b></div><div class="sum-row"><span>Screen</span><b>${sh ? sh.screen : '—'}</b></div>`;
        $('#continueBtn').disabled = !(t && sh);
    }

    $('#continueBtn').onclick = () => {
        const sh = currentShow();
        const t = theatres.find((x) => x.id === sel.theatreId);
        if (!sh || !t) return;
        CineAPI.setDraft({
            movieId: m.id,
            theatreId: t.id,
            theatreName: t.name,
            screen: sh.screen,
            date: sel.date,
            time: sh.time,
            prices: sh.prices,
            showKey: CineAPI.showKey(m.id, t.id, sh.screen, sel.date, sh.time),
            seats: []
        });
        location.href = '/seats';
    };

    await loadAndDrawTimes();
})();
