(async function () {
    if (!CS.requireLogin()) return;
    await CineAPI.ready();

    const { $, $$, esc, poster, fmtDate, money, emptyState, toast } = CS;
    const d = CineAPI.getDraft();
    const m = d && CineAPI.getMovie(d.movieId);
    if (!d || !m || !d.seats || !d.seats.length) {
        $('#flowLayout').hidden = true;
        $('#flowError').innerHTML = emptyState('fa-credit-card', 'Nothing to pay for', 'Please select your show and seats first.', '<a class="btn btn-primary" href="/movies">Browse Movies</a>');
        return;
    }

    const ticketAmount = d.seats.reduce((n, s) => n + (d.seatPrices[s] || 0), 0);
    const fee = d.seats.length * CineAPI.FEE_PER_TICKET;
    const total = ticketAmount + fee;

    $('#summaryBox').innerHTML = `<div class="sum-movie"><div class="thumb">${poster(m)}</div><div><h3>${esc(m.name)}</h3><p class="meta">${esc(m.language)} • ${esc(m.duration)}</p></div></div>
  <div class="sum-row"><span>Theatre</span><b>${esc(d.theatreName)}</b></div><div class="sum-row"><span>Screen</span><b>${d.screen}</b></div>
  <div class="sum-row"><span>Date</span><b>${esc(fmtDate(d.date))}</b></div><div class="sum-row"><span>Showtime</span><b>${esc(d.time)}</b></div>
  <div class="sum-row"><span>Seats</span><b>${esc(d.seats.join(', '))}</b></div>
  <div class="sum-row"><span>Tickets (${d.seats.length})</span><b>${money(ticketAmount)}</b></div><div class="sum-row"><span>Convenience fee</span><b>${money(fee)}</b></div>
  <div class="sum-row total"><span>Total</span><b>${money(total)}</b></div>`;
    $('#payBtn').textContent = 'Pay Now · ' + money(total);

    let method = 'UPI';
    $$('#payTabs .tab').forEach((t) => t.onclick = () => {
        method = t.dataset.m;
        $$('#payTabs .tab').forEach((x) => x.classList.toggle('active', x === t));
        $$('.pay-panel').forEach((p) => { p.hidden = p.dataset.panel !== method; });
    });

    $('#cardNo').addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
    });
    $('#cardExp').addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, '').slice(0, 4);
        if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
        e.target.value = v;
    });
    $('#cardCvv').addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 3);
    });

    const setErr = (id, text) => {
        const f = $(id).closest('.field');
        f.classList.toggle('error', !!text);
        f.querySelector('.error-msg').textContent = text || '';
        return !text;
    };

    function validate() {
        if (method === 'UPI') return setErr('#upiId', /^[\w.\-]{2,}@[A-Za-z]{2,}$/.test($('#upiId').value.trim()) ? '' : 'Enter a valid UPI ID (e.g. name@bank).');
        if (method === 'Net Banking') return setErr('#bank', $('#bank').value ? '' : 'Please choose a bank.');
        const exp = $('#cardExp').value;
        let expOk = false;
        if (/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) {
            const mm = +exp.slice(0, 2);
            const yy = 2000 + +exp.slice(3);
            const n = new Date();
            expOk = yy > n.getFullYear() || (yy === n.getFullYear() && mm >= n.getMonth() + 1);
        }
        return [
            setErr('#cardName', $('#cardName').value.trim().length >= 2 ? '' : 'Enter the name on the card.'),
            setErr('#cardNo', $('#cardNo').value.replace(/\s/g, '').length === 16 ? '' : 'Enter a 16-digit card number.'),
            setErr('#cardExp', expOk ? '' : 'Enter a valid, future expiry (MM/YY).'),
            setErr('#cardCvv', /^\d{3}$/.test($('#cardCvv').value) ? '' : 'Enter a 3-digit CVV.')
        ].every(Boolean);
    }

    const overlay = (html) => {
        $('#payOverlay').hidden = false;
        $('#payOverlayBox').innerHTML = html;
    };

    $('#payForm').onsubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;
        $('#payBtn').disabled = true;
        overlay('<div class="spinner"></div><h3>Processing payment…</h3><p class="meta">Please do not close this page.</p>');

        setTimeout(async () => {
            const res = await CineAPI.addBooking({
                movieId: m.id,
                theatreId: d.theatreId,
                screen: d.screen,
                date: d.date,
                time: d.time,
                seats: d.seats,
                paymentMethod: method
            });

            if (!res.ok) {
                $('#payOverlay').hidden = true;
                $('#payBtn').disabled = false;
                toast(res.error || 'Booking failed.', 'error');
                if (res.status === 409) {
                    setTimeout(() => { location.href = '/seats'; }, 1200);
                }
                return;
            }

            CineAPI.clearDraft();
            const b = res.booking;
            overlay(`<div class="check-circle"><i class="fa-solid fa-check"></i></div><h3>Payment Successful!</h3><p class="meta">Booking ID <b class="gold">${esc(b.bookingId)}</b><br>Generating your ticket…</p>`);
            setTimeout(() => { location.href = '/ticket?id=' + encodeURIComponent(b.bookingId); }, 1200);
        }, 1200);
    };
})();
