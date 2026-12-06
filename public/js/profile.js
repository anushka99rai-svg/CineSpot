(async function () {
    if (!CS.requireLogin()) return;
    await CineAPI.ready();

    const { $, esc, fmtDate, money, toast } = CS;
    let user = CineAPI.getCurrentUser();
    const ro = (v) => ['#pfName', '#pfPhone'].forEach((i) => { $(i).readOnly = v; });

    async function draw() {
        user = CineAPI.getCurrentUser();
        $('#pAvatar').textContent = user.name.trim().charAt(0).toUpperCase();
        $('#pName').textContent = user.name;
        $('#pEmail').textContent = user.email;
        $('#pfName').value = user.name;
        $('#pfEmail').value = user.email;
        $('#pfPhone').value = user.phone;

        const bk = await CineAPI.getUserBookings();
        const today = CineAPI.dateISO(0);
        const spent = bk.filter((b) => b.status === 'Confirmed').reduce((n, b) => n + b.total, 0);
        const upcoming = bk.filter((b) => b.status === 'Confirmed' && b.date >= today).length;
        $('#statRow').innerHTML = `<div class="stat-box"><strong>${bk.length}</strong><span>Total bookings</span></div><div class="stat-box"><strong>${upcoming}</strong><span>Upcoming shows</span></div><div class="stat-box"><strong>${money(spent)}</strong><span>Total spent</span></div>`;
        $('#recentList').innerHTML = bk.length ? bk.slice(0, 4).map((b) => {
            const m = CineAPI.getMovie(b.movieId);
            return `<div class="recent-item"><div><strong>${esc(m ? m.name : b.movieName || 'Movie')}</strong><small>${esc(b.theatreName)} · ${esc(fmtDate(b.date))} · ${esc(b.time)}</small></div><a class="btn btn-outline btn-sm" href="/ticket?id=${encodeURIComponent(b.bookingId)}">Ticket</a></div>`;
        }).join('')
            : '<p class="hint">No bookings yet. <a class="gold" href="/movies">Book your first movie →</a></p>';
    }

    const mode = (edit) => {
        ro(!edit);
        $('#editBtn').hidden = edit;
        $('#saveBtn').hidden = !edit;
        $('#cancelBtn').hidden = !edit;
        if (edit) $('#pfName').focus();
    };

    $('#editBtn').onclick = () => mode(true);
    $('#cancelBtn').onclick = () => { draw(); mode(false); };

    const err = (id, t) => {
        const f = $(id).closest('.field');
        f.classList.toggle('error', !!t);
        f.querySelector('.error-msg').textContent = t || '';
        return !t;
    };

    $('#profileForm').onsubmit = async (e) => {
        e.preventDefault();
        const ok = [
            err('#pfName', $('#pfName').value.trim().length >= 2 ? '' : 'Enter your full name.'),
            err('#pfPhone', /^[6-9]\d{9}$/.test($('#pfPhone').value.trim()) ? '' : 'Enter a valid 10-digit mobile number.')
        ].every(Boolean);
        if (!ok) return;

        const r = await CineAPI.updateUser({ name: $('#pfName').value.trim(), phone: $('#pfPhone').value.trim() });
        if (!r.ok) return toast(r.error || 'Could not update profile.', 'error');
        await draw();
        mode(false);
        toast('Profile updated');
        const h = document.querySelector('#userBtn');
        if (h) h.textContent = CineAPI.getCurrentUser().name.charAt(0).toUpperCase();
    };

    $('#logoutBtn2').onclick = async () => {
        await CineAPI.logout();
        location.href = '/';
    };

    await draw();
    mode(false);
})();
