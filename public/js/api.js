const CineAPI = (() => {
    const DRAFT_KEY = 'cs_booking_draft';
    const TIMES = ['10:00 AM', '1:30 PM', '4:30 PM', '7:30 PM', '10:00 PM'];
    const DEFAULT_PRICES = { premium: 300, standard: 220, economy: 150 };
    const FEE_PER_TICKET = 20;
    const ROWS = ['A', 'B', 'C', 'D', 'E', 'F'];
    const SEATS_PER_ROW = 8;
    const MAX_SEATS = 8;

    const state = {
        user: window.__CINESPOT_USER__ || null,
        isAdmin: Boolean(window.__CINESPOT_ADMIN__),
        movies: [],
        theatres: [],
        shows: [],
        loaded: false
    };

    let initPromise = null;

    const pad = (n) => String(n).padStart(2, '0');
    const dateISO = (offset = 0) => {
        const d = new Date();
        d.setDate(d.getDate() + offset);
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    };
    const mins = (t) => {
        const [, h, m, ap] = /(\d+):(\d+)\s*(AM|PM)/i.exec(t);
        return (Number(h) % 12 + (ap.toUpperCase() === 'PM' ? 12 : 0)) * 60 + Number(m);
    };
    const showKey = (movieId, theatreId, screen, date, time) => [movieId, theatreId, screen, date, time].join('|');

    async function req(url, options = {}) {
        const res = await fetch(url, {
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
            ...options
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            return { ok: false, status: res.status, error: data.error || 'Request failed.', ...data };
        }
        return data;
    }

    async function refreshBootstrap() {
        const data = await req('/api/bootstrap');
        if (data && Array.isArray(data.movies)) {
            state.user = data.user || null;
            state.isAdmin = Boolean(data.isAdmin);
            state.movies = data.movies;
            state.theatres = data.theatres || [];
            state.shows = data.shows || [];
            state.loaded = true;
        }
        return state;
    }

    function ready() {
        if (!initPromise) {
            initPromise = refreshBootstrap();
        }
        return initPromise;
    }

    const getMovies = () => state.movies;
    const getMovie = (id) => state.movies.find((m) => m.id === id || m._id === id) || null;

    async function saveMovie(m) {
        const isEdit = Boolean(m.id || m._id);
        const target = m.id || m._id;
        const data = await req(isEdit ? `/api/movies/${encodeURIComponent(target)}` : '/api/movies', {
            method: isEdit ? 'PUT' : 'POST',
            body: JSON.stringify(m)
        });
        if (data.ok && data.movie) {
            await refreshBootstrap();
        }
        return data;
    }

    async function deleteMovie(id) {
        const data = await req(`/api/movies/${encodeURIComponent(id)}`, { method: 'DELETE' });
        if (data.ok) {
            state.movies = state.movies.filter((m) => m.id !== id && m._id !== id);
        }
        return data;
    }

    const getTheatres = () => state.theatres;
    const getTheatre = (id) => state.theatres.find((t) => t.id === id || t._id === id) || null;

    async function saveTheatre(t) {
        const isEdit = Boolean(t.id || t._id);
        const target = t.id || t._id;
        const data = await req(isEdit ? `/api/theatres/${encodeURIComponent(target)}` : '/api/theatres', {
            method: isEdit ? 'PUT' : 'POST',
            body: JSON.stringify(t)
        });
        if (data.ok && data.theatre) {
            await refreshBootstrap();
        }
        return data;
    }

    async function deleteTheatre(id) {
        const data = await req(`/api/theatres/${encodeURIComponent(id)}`, { method: 'DELETE' });
        if (data.ok) {
            state.theatres = state.theatres.filter((t) => t.id !== id && t._id !== id);
        }
        return data;
    }

    const getShows = () => state.shows;

    async function saveShow(s) {
        const isEdit = Boolean(s.id);
        const data = await req(isEdit ? `/api/shows/${encodeURIComponent(s.id)}` : '/api/shows', {
            method: isEdit ? 'PUT' : 'POST',
            body: JSON.stringify(s)
        });
        if (data.ok && data.show) {
            await refreshBootstrap();
        }
        return data;
    }

    async function deleteShow(id) {
        const data = await req(`/api/shows/${encodeURIComponent(id)}`, { method: 'DELETE' });
        if (data.ok) {
            state.shows = state.shows.filter((s) => s.id !== id);
        }
        return data;
    }

    async function getShowtimes(movieId, theatreId, date) {
        const qs = new URLSearchParams({ movieId, theatreId, date }).toString();
        const data = await req(`/api/showtimes?${qs}`);
        return Array.isArray(data) ? data : [];
    }

    async function getBookedSeats(key) {
        const qs = new URLSearchParams({ showKey: key }).toString();
        const data = await req(`/api/seats?${qs}`);
        return Array.isArray(data) ? data : [];
    }

    async function getUserBookings() {
        const data = await req('/api/bookings');
        return Array.isArray(data) ? data : [];
    }

    async function getBooking(id) {
        const data = await req(`/api/bookings/${encodeURIComponent(id)}`);
        return data && data.bookingId ? data : null;
    }

    async function addBooking(payload) {
        return req('/api/bookings', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
    }

    const getCurrentUser = () => state.user;

    async function register({ name, email, phone, password }) {
        return req('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, phone, password })
        });
    }

    async function login(email, password) {
        const data = await req('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        if (data.ok && data.user) {
            state.user = data.user;
        }
        return data;
    }

    async function logout() {
        await req('/api/auth/logout', { method: 'POST' });
        state.user = null;
        clearDraft();
    }

    async function updateUser(patch) {
        const data = await req('/api/users/profile', {
            method: 'PUT',
            body: JSON.stringify(patch)
        });
        if (data.ok && data.user) {
            state.user = data.user;
        }
        return data;
    }

    const isAdmin = () => state.isAdmin;

    async function adminLogin(username, password) {
        const data = await req('/api/admin/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        if (data.ok) {
            state.isAdmin = true;
            return true;
        }
        return false;
    }

    async function adminLogout() {
        await req('/api/admin/logout', { method: 'POST' });
        state.isAdmin = false;
    }

    async function getAllBookings() {
        const data = await req('/api/admin/bookings');
        return Array.isArray(data) ? data : [];
    }

    async function updateBookingStatus(id, status) {
        return req(`/api/admin/bookings/${encodeURIComponent(id)}`, {
            method: 'PATCH',
            body: JSON.stringify({ status })
        });
    }

    async function getUsers() {
        const data = await req('/api/admin/users');
        return Array.isArray(data) ? data : [];
    }

    async function resetDemoData() {
        const data = await req('/api/admin/reset', { method: 'POST' });
        if (data.ok) {
            await refreshBootstrap();
        }
        return data;
    }

    const getDraft = () => {
        try {
            const v = sessionStorage.getItem(DRAFT_KEY);
            return v === null ? null : JSON.parse(v);
        } catch (e) {
            return null;
        }
    };

    const setDraft = (d) => {
        try {
            sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d));
        } catch (e) {}
    };

    const clearDraft = () => {
        try {
            sessionStorage.removeItem(DRAFT_KEY);
        } catch (e) {}
    };

    return {
        TIMES,
        DEFAULT_PRICES,
        FEE_PER_TICKET,
        ROWS,
        SEATS_PER_ROW,
        MAX_SEATS,
        dateISO,
        mins,
        showKey,
        ready,
        refreshBootstrap,
        getMovies,
        getMovie,
        saveMovie,
        deleteMovie,
        getTheatres,
        getTheatre,
        saveTheatre,
        deleteTheatre,
        getShows,
        saveShow,
        deleteShow,
        getShowtimes,
        getBookedSeats,
        getUserBookings,
        getBooking,
        addBooking,
        getCurrentUser,
        register,
        login,
        logout,
        updateUser,
        isAdmin,
        adminLogin,
        adminLogout,
        getAllBookings,
        updateBookingStatus,
        getUsers,
        resetDemoData,
        getDraft,
        setDraft,
        clearDraft
    };
})();
