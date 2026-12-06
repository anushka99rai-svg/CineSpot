(function () {
    const { $, $$, params, toast } = CS;
    function dest() {
        const r = params.get('redirect');
        try {
            const u = new URL(r, location.href);
            if (u.origin === location.origin) return u.href;
        } catch (e) {}
        return '/';
    }

    if (CineAPI.getCurrentUser()) {
        location.replace(dest());
        return;
    }

    const alertBox = $('#authAlert');
    const msg = (t, type) => {
        alertBox.textContent = t;
        alertBox.className = 'alert ' + type;
        alertBox.hidden = !t;
    };
    const setErr = (input, text) => {
        const f = input.closest('.field');
        f.classList.toggle('error', !!text);
        f.querySelector('.error-msg').textContent = text || '';
        return !text;
    };
    const clearAll = (form) => $$('.field', form).forEach((f) => {
        f.classList.remove('error');
        f.querySelector('.error-msg').textContent = '';
    });

    function tab(name) {
        $$('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === name));
        $('#signinForm').hidden = name !== 'signin';
        $('#signupForm').hidden = name !== 'signup';
        msg('');
        $('#authTitle').textContent = name === 'signin' ? 'Welcome back' : 'Create your account';
        $('#authSub').textContent = name === 'signin' ? 'Sign in to book tickets and manage your bookings.' : 'Join CineSpot to start booking in seconds.';
    }

    $$('.tab').forEach((t) => t.onclick = () => tab(t.dataset.tab));
    if (params.get('mode') === 'signup') tab('signup');
    $$('.pw-toggle').forEach((b) => b.onclick = () => {
        const i = $('#' + b.dataset.target);
        const show = i.type === 'password';
        i.type = show ? 'text' : 'password';
        b.innerHTML = `<i class="fa-regular ${show ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
    });
    $('#fillDemo').onclick = () => {
        tab('signin');
        $('#siEmail').value = 'demo@cinespot.com';
        $('#siPassword').value = 'Demo@123';
    };

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    $('#signinForm').onsubmit = async (e) => {
        e.preventDefault();
        const f = e.target;
        clearAll(f);
        msg('');
        const em = $('#siEmail');
        const pw = $('#siPassword');
        const ok = [
            setErr(em, emailRe.test(em.value.trim()) ? '' : 'Enter a valid email address.'),
            setErr(pw, pw.value ? '' : 'Password is required.')
        ].every(Boolean);
        if (!ok) return;

        const r = await CineAPI.login(em.value, pw.value);
        if (!r.ok) return msg(r.error, 'error');
        msg('Signed in successfully! Redirecting…', 'success');
        setTimeout(() => { location.href = dest(); }, 500);
    };

    $('#signupForm').onsubmit = async (e) => {
        e.preventDefault();
        const f = e.target;
        clearAll(f);
        msg('');
        const n = $('#suName');
        const em = $('#suEmail');
        const ph = $('#suPhone');
        const pw = $('#suPassword');
        const cf = $('#suConfirm');
        const ok = [
            setErr(n, n.value.trim().length >= 2 ? '' : 'Enter your full name (min 2 characters).'),
            setErr(em, emailRe.test(em.value.trim()) ? '' : 'Enter a valid email address.'),
            setErr(ph, /^[6-9]\d{9}$/.test(ph.value.trim()) ? '' : 'Enter a valid 10-digit Indian mobile number.'),
            setErr(pw, pw.value.length >= 6 && /[A-Za-z]/.test(pw.value) && /\d/.test(pw.value) ? '' : 'Min 6 characters with letters and numbers.'),
            setErr(cf, cf.value && cf.value === pw.value ? '' : 'Passwords do not match.')
        ].every(Boolean);
        if (!ok) return;

        const r = await CineAPI.register({ name: n.value, email: em.value, phone: ph.value, password: pw.value });
        if (!r.ok) return msg(r.error, 'error');
        f.reset();
        tab('signin');
        $('#siEmail').value = r.user.email;
        msg('Account created! Please sign in to continue.', 'success');
        toast('Account created');
    };
})();
