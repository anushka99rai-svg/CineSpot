(async function () {
    if (!CS.requireLogin()) return;
    await CineAPI.ready();

    const { $, $$, esc, poster, fmtDate, money, emptyState, toast } = CS;
    const d = CineAPI.getDraft();
    const m = d && CineAPI.getMovie(d.movieId);
    if (!d || !m) {
        $('#flowLayout').hidden = true;
        $('#flowError').innerHTML = emptyState('fa-couch', 'No show selected', 'Please choose a movie, theatre and showtime first.', '<a class="btn btn-primary" href="/movies">Browse Movies</a>');
        return;
    }

    const catOf = (r) => r <= 'B' ? 'premium' : r <= 'D' ? 'standard' : 'economy';
    const label = { premium: 'Premium', standard: 'Standard', economy: 'Economy' };
    const bookedList = await CineAPI.getBookedSeats(d.showKey);
    const booked = new Set(bookedList);
    let selected = (d.seats || []).filter((s) => !booked.has(s));
    const priceOf = (s) => d.prices[catOf(s[0])];

    function drawMap() {
        let html = '';
        let lastCat = '';
        CineAPI.ROWS.forEach((r) => {
            const c = catOf(r);
            if (c !== lastCat) {
                html += `<div class="category-label">${label[c]} · ${money(d.prices[c])}</div>`;
                lastCat = c;
            }
            let seats = '';
            for (let i = 1; i <= CineAPI.SEATS_PER_ROW; i++) {
                const id = r + i;
                const b = booked.has(id);
                const s = selected.includes(id);
                seats += `<button type="button" class="seat ${c} ${b ? 'booked' : ''} ${s ? 'selected' : ''}" data-seat="${id}" ${b ? 'disabled' : ''} aria-label="Seat ${id} ${label[c]} ${b ? 'booked' : money(d.prices[c])}" aria-pressed="${s}">${i}</button>`;
                if (i === CineAPI.SEATS_PER_ROW / 2) seats += '<span class="aisle"></span>';
            }
            html += `<div class="seat-row"><span class="row-label">${r}</span>${seats}<span class="row-label">${r}</span></div>`;
        });
        $('#seatMap').innerHTML = html;
        $$('.seat:not(.booked)').forEach((b) => b.onclick = () => toggle(b.dataset.seat));
    }

    function toggle(id) {
        if (booked.has(id)) return;
        if (selected.includes(id)) {
            selected = selected.filter((s) => s !== id);
        } else {
            if (selected.length >= CineAPI.MAX_SEATS) return toast(`You can select up to ${CineAPI.MAX_SEATS} seats.`, 'error');
            selected.push(id);
        }
        selected.sort();
        drawMap();
        drawSummary();
    }

    function drawSummary() {
        const sub = selected.reduce((n, s) => n + priceOf(s), 0);
        $('#summaryBox').innerHTML = `<div class="sum-movie"><div class="thumb">${poster(m)}</div><div><h3>${esc(m.name)}</h3><p class="meta">${esc(d.theatreName)} · Screen ${d.screen}</p></div></div>
  <div class="sum-row"><span>Date</span><b>${esc(fmtDate(d.date))}</b></div><div class="sum-row"><span>Showtime</span><b>${esc(d.time)}</b></div>
  <div class="sum-row"><span>Seats</span><b>${selected.length ? `<span class="seat-chips">${selected.map((s) => `<span class="chip">${s}</span>`).join('')}</span>` : '—'}</b></div>
  <div class="sum-row"><span>Tickets</span><b>${selected.length}</b></div>
  <div class="sum-row total"><span>Total</span><b>${money(sub)}</b></div><p class="hint">Convenience fee is added at payment.</p>`;
        $('#continueBtn').disabled = !selected.length;
    }

    $('#continueBtn').onclick = () => {
        if (!selected.length) return;
        CineAPI.setDraft({
            ...d,
            seats: selected,
            seatPrices: Object.fromEntries(selected.map((s) => [s, priceOf(s)]))
        });
        location.href = '/payment';
    };

    drawMap();
    drawSummary();
})();
