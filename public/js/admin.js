(async function () {
    const { $, $$, esc, money, fmtDate, toast, poster } = CS;
    const A = CineAPI;
    await A.ready();

    const SECTIONS = [
        ['overview', 'Overview', 'fa-gauge-high', 'Platform statistics at a glance'],
        ['movies', 'Movies', 'fa-film', 'Add, edit and remove movies'],
        ['theatres', 'Theatres', 'fa-building', 'Manage theatres and screens'],
        ['shows', 'Shows', 'fa-calendar-days', 'Schedule shows and set ticket prices'],
        ['bookings', 'Bookings', 'fa-ticket', 'All sample and completed bookings'],
        ['users', 'Users', 'fa-users', 'Registered users']
    ];

    let current = SECTIONS.some((s) => s[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
    let cachedBookings = [];
    let cachedUsers = [];

    const movieName = (id) => (A.getMovie(id) || {}).name || '(deleted movie)';
    const theatreName = (id) => (A.getTheatre(id) || {}).name || '(deleted theatre)';

    async function start() {
        if (A.isAdmin()) {
            $('#adminGate').hidden = true;
            $('#adminApp').hidden = false;
            shell();
            await render();
        } else {
            $('#adminGate').hidden = false;
            $('#adminApp').hidden = true;
        }
    }

    $('#gateForm').onsubmit = async (e) => {
        e.preventDefault();
        const ok = await A.adminLogin($('#adUser').value.trim(), $('#adPass').value);
        if (ok) {
            $('#gateErr').hidden = true;
            await start();
        } else {
            const g = $('#gateErr');
            g.textContent = 'Invalid demo admin credentials.';
            g.hidden = false;
        }
    };

    $('#adminLogout').onclick = async () => {
        await A.adminLogout();
        await start();
    };

    $('#resetData').onclick = async () => {
        if (!confirm('Reset ALL demo data (movies, theatres, shows, bookings, users)?')) return;
        const r = await A.resetDemoData();
        if (r.ok) {
            toast('Demo data reset');
            await render();
        } else {
            toast(r.error || 'Reset failed', 'error');
        }
    };

    $('#menuToggle').onclick = () => $('#sidebar').classList.toggle('open');

    function shell() {
        $('#sideNav').innerHTML = SECTIONS.map((s) => `<button class="side-link" data-s="${s[0]}"><i class="fa-solid ${s[2]}"></i>${s[1]}</button>`).join('');
        $$('.side-link').forEach((b) => b.onclick = async () => {
            current = b.dataset.s;
            location.hash = current;
            $('#sidebar').classList.remove('open');
            await render();
        });
    }

    function modal(title, body, onSave, saveText = 'Save') {
        const o = document.createElement('div');
        o.className = 'modal-overlay';
        o.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h3>${esc(title)}</h3><button class="icon-btn" type="button" data-x aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>
 <form novalidate><div class="alert error" data-err hidden></div>${body}<div class="modal-actions"><button type="button" class="btn" data-x>Cancel</button><button type="submit" class="btn btn-primary">${saveText}</button></div></form></div>`;
        document.body.appendChild(o);
        const close = () => o.remove();
        $$('[data-x]', o).forEach((b) => b.onclick = close);
        o.addEventListener('mousedown', (e) => { if (e.target === o) close(); });
        $('form', o).onsubmit = async (e) => {
            e.preventDefault();
            const err = await onSave(new FormData(e.target), o);
            if (err) {
                const b = $('[data-err]', o);
                b.textContent = err;
                b.hidden = false;
            } else {
                close();
            }
        };
        return o;
    }

    const inp = (label, name, val = '', type = 'text', cls = '', extra = '') => `<div class="field ${cls}"><label>${label}</label><input name="${name}" type="${type}" value="${esc(val)}" ${extra}></div>`;
    const sel = (label, name, opts, val, cls = '') => `<div class="field ${cls}"><label>${label}</label><select name="${name}">${opts.map((o) => `<option value="${esc(o[0])}" ${String(o[0]) === String(val) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></div>`;
    const list = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);

    const views = {
        overview() {
            const bk = cachedBookings;
            const rev = bk.filter((b) => b.status === 'Confirmed').reduce((n, b) => n + b.total, 0);
            const cards = [
                ['fa-film', 'Total Movies', A.getMovies().length],
                ['fa-building', 'Total Theatres', A.getTheatres().length],
                ['fa-calendar-days', 'Total Shows', A.getShows().length],
                ['fa-ticket', 'Total Bookings', bk.length],
                ['fa-users', 'Total Users', cachedUsers.length],
                ['fa-indian-rupee-sign', 'Revenue', money(rev), 'gold']
            ];
            const counts = {};
            bk.filter((b) => b.status === 'Confirmed').forEach((b) => { counts[b.movieId] = (counts[b.movieId] || 0) + b.seats.length; });
            const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
            const max = top.length ? top[0][1] : 1;
            return `<div class="stat-grid">${cards.map((c) => `<div class="stat-card ${c[3] || ''}"><i class="fa-solid ${c[0]}"></i><div><strong>${c[2]}</strong><span>${c[1]}</span></div></div>`).join('')}</div>
<div class="two-col"><div class="panel"><h2>Top Movies by Tickets Sold</h2>${top.length ? top.map(([id, n]) => `<div class="bar-row"><span class="truncate">${esc(movieName(id))}</span><div class="bar-track"><div class="bar-fill" style="width:${(n / max) * 100}%"></div></div><b>${n}</b></div>`).join('') : '<p class="hint">No bookings yet.</p>'}</div>
<div class="panel"><h2>Recent Bookings</h2>${bk.slice(-5).reverse().map((b) => `<div class="recent-item"><div><strong>${esc(movieName(b.movieId))}</strong><small>${esc(b.bookingId)} · ${esc(b.userName)}</small></div><b>${money(b.total)}</b></div>`).join('') || '<p class="hint">No bookings yet.</p>'}</div></div>`;
        },
        movies() {
            return '<div class="toolbar"><input type="search" id="movieSearch" placeholder="Search movies…"></div><div class="table-wrap"><table><thead><tr><th></th><th>Title</th><th>Genre</th><th>Language</th><th>Duration</th><th>Release</th><th>Rating</th><th>Director</th><th>Cast</th><th>Status</th><th>Actions</th></tr></thead><tbody id="movieRows"></tbody></table></div>';
        },
        theatres() {
            return '<div class="table-wrap"><table><thead><tr><th>Name</th><th>Location</th><th>Screens</th><th>Actions</th></tr></thead><tbody id="theatreRows"></tbody></table></div>';
        },
        shows() {
            return '<div class="table-wrap"><table><thead><tr><th>Movie</th><th>Theatre</th><th>Screen</th><th>Date</th><th>Time</th><th>Premium</th><th>Standard</th><th>Economy</th><th>Actions</th></tr></thead><tbody id="showRows"></tbody></table></div><p class="hint" style="margin-top:12px">Shows added here override the default timings/prices on the booking pages for that movie, theatre, date and time.</p>';
        },
        bookings() {
            return '<div class="table-wrap"><table><thead><tr><th>Booking ID</th><th>Customer</th><th>Movie</th><th>Theatre</th><th>Date</th><th>Time</th><th>Seats</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead><tbody id="bookingRows"></tbody></table></div>';
        },
        users() {
            return '<div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Bookings</th></tr></thead><tbody id="userRows"></tbody></table></div>';
        }
    };

    const none = (c, t) => `<tr><td colspan="${c}" class="hint" style="text-align:center;padding:30px">${t}</td></tr>`;

    const fill = {
        movies() {
            const q = ($('#movieSearch').value || '').toLowerCase();
            const rows = A.getMovies().filter((m) => m.name.toLowerCase().includes(q));
            $('#movieRows').innerHTML = rows.map((m) => `<tr><td><div class="thumb-sm">${poster(m)}</div></td><td><b>${esc(m.name)}</b></td><td>${esc(m.genre.join(', '))}</td><td>${esc(m.language)}</td><td>${esc(m.duration)}</td><td>${esc(m.releaseDate)}</td><td class="gold">${Number(m.rating).toFixed(1)}</td><td>${esc(m.director || '—')}</td><td class="truncate" title="${esc(m.cast.join(', '))}">${esc(m.cast.join(', '))}</td><td><span class="badge ${m.status === 'Coming Soon' ? 'gold' : 'ok'}">${esc(m.status || 'Now Showing')}</span></td>
<td><div class="row-actions"><button class="btn btn-outline btn-sm" data-edit="${esc(m.id)}">Edit</button><button class="btn btn-danger btn-sm" data-del="${esc(m.id)}">Delete</button></div></td></tr>`).join('') || none(11, 'No movies match.');
            $$('[data-edit]').forEach((b) => b.onclick = () => movieForm(A.getMovie(b.dataset.edit)));
            $$('[data-del]').forEach((b) => b.onclick = async () => {
                if (!confirm('Delete "' + movieName(b.dataset.del) + '"?')) return;
                await A.deleteMovie(b.dataset.del);
                toast('Movie deleted');
                fill.movies();
            });
        },
        theatres() {
            $('#theatreRows').innerHTML = A.getTheatres().map((t) => `<tr><td><b>${esc(t.name)}</b></td><td>${esc(t.location)}</td><td>${t.screens}</td><td><div class="row-actions"><button class="btn btn-outline btn-sm" data-edit="${esc(t.id)}">Edit</button><button class="btn btn-danger btn-sm" data-del="${esc(t.id)}">Delete</button></div></td></tr>`).join('') || none(4, 'No theatres yet.');
            $$('[data-edit]').forEach((b) => b.onclick = () => theatreForm(A.getTheatre(b.dataset.edit)));
            $$('[data-del]').forEach((b) => b.onclick = async () => {
                if (!confirm('Delete "' + theatreName(b.dataset.del) + '"?')) return;
                await A.deleteTheatre(b.dataset.del);
                toast('Theatre deleted');
                fill.theatres();
            });
        },
        shows() {
            const rows = [...A.getShows()].sort((a, b) => a.date.localeCompare(b.date));
            $('#showRows').innerHTML = rows.map((s) => `<tr><td><b>${esc(movieName(s.movieId))}</b></td><td>${esc(theatreName(s.theatreId))}</td><td>${s.screen}</td><td>${esc(fmtDate(s.date))}</td><td>${esc(s.time)}</td><td>${money(s.prices.premium)}</td><td>${money(s.prices.standard)}</td><td>${money(s.prices.economy)}</td><td><div class="row-actions"><button class="btn btn-outline btn-sm" data-edit="${esc(s.id)}">Edit</button><button class="btn btn-danger btn-sm" data-del="${esc(s.id)}">Delete</button></div></td></tr>`).join('') || none(9, 'No shows scheduled.');
            $$('[data-edit]').forEach((b) => b.onclick = () => showForm(A.getShows().find((s) => s.id === b.dataset.edit)));
            $$('[data-del]').forEach((b) => b.onclick = async () => {
                if (!confirm('Delete this show?')) return;
                await A.deleteShow(b.dataset.del);
                toast('Show deleted');
                fill.shows();
            });
        },
        bookings() {
            const rows = cachedBookings.slice().reverse();
            $('#bookingRows').innerHTML = rows.map((b) => `<tr><td class="gold">${esc(b.bookingId)}</td><td>${esc(b.userName)}<br><small class="muted">${esc(b.userEmail)}</small></td><td>${esc(movieName(b.movieId))}</td><td>${esc(b.theatreName)}</td><td>${esc(fmtDate(b.date))}</td><td>${esc(b.time)}</td><td>${esc(b.seats.join(', '))}</td><td>${money(b.total)}</td><td><span class="badge ${b.status === 'Confirmed' ? 'ok' : 'bad'}">${esc(b.status)}</span></td>
<td><button class="btn btn-sm ${b.status === 'Confirmed' ? 'btn-danger' : 'btn-outline'}" data-toggle="${esc(b.bookingId)}">${b.status === 'Confirmed' ? 'Cancel' : 'Reconfirm'}</button></td></tr>`).join('') || none(10, 'No bookings yet.');
            $$('[data-toggle]').forEach((b) => b.onclick = async () => {
                const bk = cachedBookings.find((x) => x.bookingId === b.dataset.toggle);
                const nextStatus = bk.status === 'Confirmed' ? 'Cancelled' : 'Confirmed';
                const r = await A.updateBookingStatus(bk.bookingId, nextStatus);
                if (r.ok && r.booking) {
                    bk.status = r.booking.status;
                    fill.bookings();
                    toast('Booking updated');
                }
            });
        },
        users() {
            const bk = cachedBookings;
            $('#userRows').innerHTML = cachedUsers.map((u) => `<tr><td><b>${esc(u.name)}</b></td><td>${esc(u.email)}</td><td>${esc(u.phone)}</td><td>${esc(fmtDate(u.joined))}</td><td>${bk.filter((b) => b.userEmail === u.email).length}</td></tr>`).join('') || none(5, 'No users.');
        }
    };

    function movieForm(m) {
        const isNew = !m;
        m = m || { name: '', genre: [], language: '', duration: '', releaseDate: '', rating: '', director: '', cast: [], poster: '', description: '', status: 'Now Showing', movieUrl: '' };
        modal(isNew ? 'Add Movie' : 'Edit Movie', `<div class="form-grid">${inp('Title *', 'name', m.name, 'text', 'full')}${inp('Genre (comma separated) *', 'genre', m.genre.join(', '))}${inp('Language *', 'language', m.language)}
${inp('Duration (e.g. 2h 10m) *', 'duration', m.duration)}${inp('Release date *', 'releaseDate', m.releaseDate, 'date')}${inp('Rating (0–10) *', 'rating', m.rating, 'number', '', 'step="0.1" min="0" max="10"')}${inp('Director', 'director', m.director)}
${inp('Cast (comma separated)', 'cast', m.cast.join(', '), 'text', 'full')}${inp('Poster URL (optional)', 'poster', m.poster, 'text', 'full', 'placeholder="https://… or /assets/posters/file.jpg"')}${sel('Status', 'status', [['Now Showing', 'Now Showing'], ['Coming Soon', 'Coming Soon']], m.status)}
<div class="field full"><label>Description</label><textarea name="description">${esc(m.description)}</textarea></div></div>`, async (fd) => {
            const g = (x) => String(fd.get(x) || '').trim();
            const rating = parseFloat(fd.get('rating'));
            if (!g('name') || !list(g('genre')).length || !g('language') || !g('duration') || !g('releaseDate')) return 'Please fill all required fields (*).';
            if (isNaN(rating) || rating < 0 || rating > 10) return 'Rating must be between 0 and 10.';
            const r = await A.saveMovie({
                ...m,
                name: g('name'),
                genre: list(g('genre')),
                language: g('language'),
                duration: g('duration'),
                releaseDate: g('releaseDate'),
                rating,
                director: g('director'),
                cast: list(g('cast')),
                poster: g('poster'),
                description: g('description'),
                status: g('status'),
                movieUrl: m.movieUrl || ''
            });
            if (!r.ok) return r.error || 'Could not save movie.';
            toast(isNew ? 'Movie added' : 'Movie updated');
            fill.movies();
        });
    }

    function theatreForm(t) {
        const isNew = !t;
        t = t || { name: '', location: '', screens: 3 };
        modal(isNew ? 'Add Theatre' : 'Edit Theatre', inp('Theatre name *', 'name', t.name) + inp('Location *', 'location', t.location) + inp('Number of screens *', 'screens', t.screens, 'number', '', 'min="1" max="20"'), async (fd) => {
            const n = String(fd.get('name')).trim();
            const l = String(fd.get('location')).trim();
            const s = parseInt(fd.get('screens'), 10);
            if (!n || !l) return 'Name and location are required.';
            if (!(s >= 1 && s <= 20)) return 'Screens must be between 1 and 20.';
            const r = await A.saveTheatre({ ...t, name: n, location: l, screens: s });
            if (!r.ok) return r.error || 'Could not save theatre.';
            toast(isNew ? 'Theatre added' : 'Theatre updated');
            fill.theatres();
        });
    }

    function showForm(s) {
        const isNew = !s;
        const ths = A.getTheatres();
        const mvs = A.getMovies();
        if (!ths.length || !mvs.length) return toast('Add at least one movie and one theatre first.', 'error');
        s = s || { movieId: mvs[0].id, theatreId: ths[0].id, screen: 1, date: A.dateISO(1), time: A.TIMES[0], prices: { ...A.DEFAULT_PRICES } };
        const o = modal(isNew ? 'Add Show' : 'Edit Show', `<div class="form-grid">${sel('Movie', 'movieId', mvs.map((m) => [m.id, m.name]), s.movieId, 'full')}${sel('Theatre', 'theatreId', ths.map((t) => [t.id, t.name]), s.theatreId)}${sel('Screen', 'screen', [], s.screen)}
${inp('Date', 'date', s.date, 'date')}${sel('Showtime', 'time', A.TIMES.map((t) => [t, t]), s.time)}<span></span>${inp('Premium ₹ (A–B)', 'premium', s.prices.premium, 'number', '', 'min="1"')}${inp('Standard ₹ (C–D)', 'standard', s.prices.standard, 'number', '', 'min="1"')}${inp('Economy ₹ (E–F)', 'economy', s.prices.economy, 'number', '', 'min="1"')}</div>`, async (fd) => {
            const p = { premium: +fd.get('premium'), standard: +fd.get('standard'), economy: +fd.get('economy') };
            if (!fd.get('date')) return 'Please choose a date.';
            if (Object.values(p).some((v) => !(v > 0))) return 'Enter valid ticket prices.';
            const r = await A.saveShow({
                ...s,
                movieId: fd.get('movieId'),
                theatreId: fd.get('theatreId'),
                screen: +fd.get('screen'),
                date: fd.get('date'),
                time: fd.get('time'),
                prices: p
            });
            if (!r.ok) return r.error || 'Could not save show.';
            toast(isNew ? 'Show added' : 'Show updated');
            fill.shows();
        });

        const syncScreens = () => {
            const t = A.getTheatre($('[name=theatreId]', o).value);
            const cur = $('[name=screen]', o).value || s.screen;
            $('[name=screen]', o).innerHTML = Array.from({ length: t.screens }, (_, i) => `<option value="${i + 1}" ${+cur === i + 1 ? 'selected' : ''}>Screen ${i + 1}</option>`).join('');
        };
        $('[name=theatreId]', o).onchange = syncScreens;
        syncScreens();
    }

    async function render() {
        const sec = SECTIONS.find((x) => x[0] === current) || SECTIONS[0];
        $$('.side-link').forEach((b) => b.classList.toggle('active', b.dataset.s === sec[0]));
        $('#viewTitle').textContent = sec[1];
        $('#viewSub').textContent = sec[3];
        const addLabels = { movies: ['Add Movie', () => movieForm()], theatres: ['Add Theatre', () => theatreForm()], shows: ['Add Show', () => showForm()] };
        const a = addLabels[sec[0]];
        $('#viewAction').innerHTML = a ? `<button class="btn btn-primary" id="addBtn"><i class="fa-solid fa-plus"></i> ${a[0]}</button>` : '';
        if (a) $('#addBtn').onclick = a[1];

        if (sec[0] === 'overview' || sec[0] === 'bookings' || sec[0] === 'users') {
            [cachedBookings, cachedUsers] = await Promise.all([A.getAllBookings(), A.getUsers()]);
        }

        $('#adminView').innerHTML = views[sec[0]]();
        if (fill[sec[0]]) fill[sec[0]]();
        if (sec[0] === 'movies') $('#movieSearch').oninput = fill.movies;
    }

    window.addEventListener('hashchange', async () => {
        const h = location.hash.slice(1);
        if (SECTIONS.some((s) => s[0] === h) && A.isAdmin()) {
            current = h;
            await render();
        }
    });

    await start();
})();
