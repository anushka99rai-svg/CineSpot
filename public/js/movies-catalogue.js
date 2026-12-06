(async function () {
    const { $, esc, params, movieCard, emptyState } = CS;
    await CineAPI.ready();

    const PAGE = 12;
    let shown = PAGE;
    let timer;
    const all = CineAPI.getMovies();
    const uniq = (k) => [...new Set(all.flatMap((m) => [].concat(m[k])).filter(Boolean))].sort();
    const fillSel = (id, label, vals) => {
        $(id).innerHTML = `<option value="">${label}</option>` + vals.map((v) => `<option>${esc(v)}</option>`).join('');
    };
    fillSel('#genreFilter', 'All genres', uniq('genre'));
    fillSel('#languageFilter', 'All languages', uniq('language'));

    const setIf = (id, v) => {
        if (v && [...$(id).options].some((o) => o.value === v || o.text === v)) $(id).value = v;
    };
    $('#searchInput').value = params.get('q') || '';
    setIf('#genreFilter', params.get('genre'));
    setIf('#languageFilter', params.get('language'));
    setIf('#statusFilter', params.get('status'));

    function filtered() {
        const q = $('#searchInput').value.trim().toLowerCase();
        const g = $('#genreFilter').value;
        const l = $('#languageFilter').value;
        const s = $('#statusFilter').value;
        const sort = $('#sortSelect').value;
        const r = CineAPI.getMovies().filter((m) => (!q || m.name.toLowerCase().includes(q)) && (!g || m.genre.includes(g)) && (!l || m.language === l) && (!s || m.status === s));
        const by = {
            'rating-desc': (a, b) => b.rating - a.rating,
            'rating-asc': (a, b) => a.rating - b.rating,
            'date-desc': (a, b) => b.releaseDate.localeCompare(a.releaseDate),
            'date-asc': (a, b) => a.releaseDate.localeCompare(b.releaseDate),
            'name': (a, b) => a.name.localeCompare(b.name)
        }[sort];
        return by ? r.sort(by) : r;
    }

    function render() {
        const r = filtered();
        const total = CineAPI.getMovies().length;
        $('#resultCount').innerHTML = `Showing <strong>${Math.min(shown, r.length)}</strong> of <strong>${r.length}</strong> matching movies <span class="muted">(${total} total)</span>`;
        $('#movieGrid').innerHTML = r.length ? r.slice(0, shown).map(movieCard).join('')
            : emptyState('fa-film', 'No movies found', 'Try a different search or clear your filters.', '<button class="btn btn-primary" id="emptyClear">Clear Filters</button>');
        $('#loadMoreWrap').hidden = r.length <= shown;
        const ec = $('#emptyClear');
        if (ec) ec.onclick = clear;
    }

    function clear() {
        ['#searchInput', '#genreFilter', '#languageFilter', '#statusFilter', '#sortSelect'].forEach((i) => { $(i).value = ''; });
        shown = PAGE;
        history.replaceState(null, '', location.pathname);
        render();
    }

    const reset = () => { shown = PAGE; render(); };
    $('#searchInput').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(reset, 200); });
    ['#genreFilter', '#languageFilter', '#statusFilter', '#sortSelect'].forEach((i) => $(i).addEventListener('change', reset));
    $('#clearFilters').onclick = clear;
    $('#loadMore').onclick = () => { shown += PAGE; render(); };
    render();
})();
