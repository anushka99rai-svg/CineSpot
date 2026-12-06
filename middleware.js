const User = require("./models/user.js");
const { parseCookies, verifyToken } = require("./utils/auth.js");

async function attachUser(req, res, next) {
    req.user = null;
    req.isAdmin = false;
    res.locals.currUser = null;
    res.locals.isAdmin = false;

    const cookies = parseCookies(req);

    if (cookies.cs_token) {
        const payload = verifyToken(cookies.cs_token);
        if (payload && payload.id) {
            try {
                const user = await User.findById(payload.id).select("-passwordHash");
                if (user) {
                    req.user = user;
                    res.locals.currUser = {
                        id: user._id.toString(),
                        name: user.name,
                        email: user.email,
                        phone: user.phone,
                        role: user.role,
                        joined: user.joined
                    };
                }
            } catch (err) {
                req.user = null;
            }
        }
    }

    if (cookies.cs_admin) {
        const adminPayload = verifyToken(cookies.cs_admin);
        if (adminPayload && adminPayload.admin === true) {
            req.isAdmin = true;
            res.locals.isAdmin = true;
        }
    }

    next();
}

function isLoggedIn(req, res, next) {
    if (!req.user) {
        return res.redirect("/auth?redirect=" + encodeURIComponent(req.originalUrl));
    }
    next();
}

function isLoggedInApi(req, res, next) {
    if (!req.user) {
        return res.status(401).json({ ok: false, error: "Authentication required." });
    }
    next();
}

function isAdminApi(req, res, next) {
    if (!req.isAdmin) {
        return res.status(403).json({ ok: false, error: "Admin authorization required." });
    }
    next();
}

module.exports = {
    attachUser,
    isLoggedIn,
    isLoggedInApi,
    isAdminApi
};
