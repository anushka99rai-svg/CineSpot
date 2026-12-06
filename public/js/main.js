(function () {
    'use strict';
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const link = (p) => '/' + String(p || '').replace(/^\/+/, '');
    const params = new URLSearchParams(location.search);
    const fmtDate = (iso, o = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) => {
        if (!iso) return '—';
        const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
        return new Date(y, m - 1, d).toLocaleDateString('en-IN', o);
    };
    const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
    const hue = (s) => {
        let h = 0;
        for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360;
        return h;
    };

    function fallbackPoster(m) {
        const g = (m.genre && m.genre[0]) || '';
        return `<div class="poster-fallback" style="--h:${hue(m.name)}"><i class="fa-solid fa-film"></i><strong>${esc(m.name)}</strong><span>${esc(g)}${g ? ' • ' : ''}${esc((m.releaseDate || '').slice(0, 4))}</span></div>`;
    }

    function poster(m) {
        if (!m.poster) return fallbackPoster(m);
        return `<img class="poster-img" src="${esc(m.poster)}" alt="${esc(m.name)} poster" loading="lazy" data-id="${esc(m.id)}">`;
    }

    document.addEventListener('error', (e) => {
        const t = e.target;
        if (t && t.tagName === 'IMG' && t.classList.contains('poster-img')) {
            const m = CineAPI.getMovie(t.dataset.id) || { name: t.alt, genre: [], releaseDate: '' };
            const tmp = document.createElement('div');
            tmp.innerHTML = fallbackPoster(m);
            t.replaceWith(tmp.firstElementChild);
        }
    }, true);

    const isNow = (m) => m.status !== 'Coming Soon';
    const detailsUrl = (m) => '/movies/' + encodeURIComponent(m.id);
    const bookUrl = (m) => '/show-selection?movie=' + encodeURIComponent(m.id);

    function movieCard(m) {
        const now = isNow(m);
        return `<article class="movie-card">
  <a class="poster-wrap" href="${detailsUrl(m)}" aria-label="View ${esc(m.name)}">${poster(m)}
    <span class="rating-badge"><i class="fa-solid fa-star"></i> ${Number(m.rating).toFixed(1)}</span>
    ${now ? '' : '<span class="status-badge">Coming Soon</span>'}</a>
  <div class="movie-info"><h3><a href="${detailsUrl(m)}">${esc(m.name)}</a></h3>
    <p class="meta">${esc(m.language)} • ${esc(m.duration)}${now ? '' : ' • Releasing ' + esc(fmtDate(m.releaseDate, { day: 'numeric', month: 'short', year: 'numeric' }))}</p>
    <div class="chips">${m.genre.map((g) => `<span class="chip">${esc(g)}</span>`).join('')}</div>
    <div class="card-actions"><a class="btn btn-outline btn-sm" href="${detailsUrl(m)}">View Details</a>
    ${now ? `<a class="btn btn-primary btn-sm" href="${bookUrl(m)}">Book Tickets</a>` : '<button class="btn btn-sm" disabled>Coming Soon</button>'}</div></div></article>`;
    }

    function toast(msg, type = 'success') {
        let box = $('#toastBox');
        if (!box) {
            box = document.createElement('div');
            box.id = 'toastBox';
            box.className = 'toast-box';
            document.body.appendChild(box);
        }
        const t = document.createElement('div');
        t.className = 'toast ' + type;
        t.innerHTML = `<i class="fa-solid ${type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}"></i><span>${esc(msg)}</span>`;
        box.appendChild(t);
        setTimeout(() => {
            t.classList.add('out');
            setTimeout(() => t.remove(), 300);
        }, 3200);
    }

    function requireLogin() {
        if (CineAPI.getCurrentUser()) return true;
        location.href = '/auth?redirect=' + encodeURIComponent(location.pathname + location.search);
        return false;
    }

    const emptyState = (icon, title, text, btn) => `<div class="empty-state"><i class="fa-solid ${icon}"></i><h3>${esc(title)}</h3><p>${esc(text)}</p>${btn || ''}</div>`;

    function bindHeader() {
        const burger = $('#navBurger');
        const navLinks = $('#navLinks');
        if (burger && navLinks) {
            burger.onclick = () => navLinks.classList.toggle('open');
        }
        const searchToggle = $('#searchToggle');
        const searchBar = $('#searchBar');
        if (searchToggle && searchBar) {
            searchToggle.onclick = () => {
                searchBar.hidden = !searchBar.hidden;
                if (!searchBar.hidden) $('#globalSearch').focus();
            };
            searchBar.onsubmit = (e) => {
                e.preventDefault();
                const q = $('#globalSearch').value.trim();
                location.href = '/movies' + (q ? '?q=' + encodeURIComponent(q) : '');
            };
        }
        const userBtn = $('#userBtn');
        const userDrop = $('#userDrop');
        const logoutBtn = $('#logoutBtn');
        if (userBtn && userDrop) {
            userBtn.onclick = (e) => {
                e.stopPropagation();
                userDrop.hidden = !userDrop.hidden;
            };
            document.addEventListener('click', () => {
                userDrop.hidden = true;
            });
        }
        if (logoutBtn) {
            logoutBtn.onclick = async () => {
                await CineAPI.logout();
                location.href = '/';
            };
        }
    }

    async function initHome() {
        await CineAPI.ready();
        const all = CineAPI.getMovies();
        const now = all.filter(isNow);
        const soon = all.filter((m) => !isNow(m));
        const feat = [...now].sort((a, b) => b.rating - a.rating)[0];
        const stat = (id, v) => {
            const el = $(id);
            if (el) el.textContent = v;
        };
        stat('#statMovies', all.length);
        stat('#statTheatres', CineAPI.getTheatres().length);
        stat('#statLang', new Set(all.map((m) => m.language)).size);
        if (feat && $('#heroFeatured')) {
            $('#heroFeatured').innerHTML = `<a class="feat-poster" href="${detailsUrl(feat)}">${poster(feat)}</a>
  <div class="feat-info"><span class="eyebrow">Featured · Top rated now showing</span><h3>${esc(feat.name)}</h3>
  <p class="meta"><span class="gold"><i class="fa-solid fa-star"></i> ${feat.rating.toFixed(1)}</span> • ${esc(feat.language)} • ${esc(feat.duration)}</p>
  <div class="chips">${feat.genre.map((g) => `<span class="chip">${esc(g)}</span>`).join('')}</div><p class="feat-desc">${esc(feat.description || '')}</p>
  <div class="card-actions"><a class="btn btn-primary btn-sm" href="${bookUrl(feat)}">Book Tickets</a><a class="btn btn-outline btn-sm" href="${detailsUrl(feat)}">View Details</a></div></div>`;
        }
        if ($('#nowShowingGrid')) {
            $('#nowShowingGrid').innerHTML = now.slice(0, 8).map(movieCard).join('');
        }
        if ($('#comingSoonGrid')) {
            $('#comingSoonGrid').innerHTML = soon.length ? soon.map(movieCard).join('') : emptyState('fa-calendar', 'Nothing announced yet', 'New releases will appear here soon.');
        }
    }

    window.CS = { $, $$, esc, link, params, fmtDate, money, poster, movieCard, toast, requireLogin, emptyState, isNow, detailsUrl, bookUrl };
    document.addEventListener('DOMContentLoaded', () => {
        bindHeader();
        if (document.body.dataset.page === 'home') {
            initHome();
        }
    });
})();
