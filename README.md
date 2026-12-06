# CineSpot

An online movie ticket booking platform built with **Node.js, Express, MongoDB (Mongoose), EJS (`ejs-mate`)**, and a **vanilla HTML, CSS, and JavaScript** frontend.

## Features

- **Home & Catalogue (`/`, `/movies`)**: Featured top-rated film, *Now Showing* and *Coming Soon* sections, live search, genre/language/status filters, sorting, and load-more pagination.
- **Movie Details (`/movies/:id`)**: Full synopsis, rating, cast, director, release date, and related movie recommendations.
- **Booking Flow (`/show-selection` → `/seats` → `/payment` → `/ticket`)**:
  - Pick a theatre, date, and showtime with screen assignment and custom show pricing support.
  - Interactive 48-seat map (`A–F × 8`) with Premium, Standard, and Economy tiers (up to 8 seats per booking) and conflict checking against existing bookings.
  - Simulated checkout (UPI, Debit/Credit Card, Net Banking) with `₹20` per-ticket convenience fee.
  - Printable digital ticket with a generated QR code and booking ID.
- **User Accounts (`/auth`, `/profile`, `/bookings`)**: Sign up and sign in using scrypt-hashed passwords and HMAC-signed `httpOnly` cookies, profile updates, and personal booking history.
- **Admin Dashboard (`/admin`)**: Overview statistics, CRUD management for movies, theatres, and scheduled shows, booking cancellation/reconfirmation, registered users list, and demo data reset.

## Tech Stack

- **Backend**: Node.js, Express 5, Mongoose, `method-override`
- **Templating**: EJS, `ejs-mate`
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (`fetch`)
- **Database**: MongoDB

## Project Structure

```text
CineSpot/
├── app.js
├── middleware.js
├── package.json
├── controllers/
│   ├── admin.js
│   ├── bookings.js
│   ├── movies.js
│   └── users.js
├── models/
│   ├── booking.js
│   ├── movies.js
│   ├── show.js
│   ├── theatre.js
│   └── user.js
├── routes/
│   ├── admin.js
│   ├── api.js
│   ├── bookings.js
│   ├── movies.js
│   └── users.js
├── utils/
│   ├── ExpressError.js
│   ├── auth.js
│   └── wrapAsync.js
├── init/
│   ├── data.js
│   └── index.js
├── views/
│   ├── layouts/boilerplate.ejs
│   ├── includes/
│   ├── movies/
│   ├── bookings/
│   ├── users/
│   ├── admin/
│   └── error.ejs
└── public/
    ├── assets/posters/
    ├── css/
    └── js/
```

## Getting Started

### Prerequisites

- Node.js
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or provide a custom `MONGO_URL`)

### Installation & Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Seed the database (20 movies, 4 theatres, sample shows, users, and bookings):

   ```bash
   npm run seed
   ```

   *(If `movies` and `users` collections are empty when starting the server, `app.js` also seeds initial data automatically.)*

3. Start the server:

   ```bash
   npm start
   ```

4. Open in your browser:

   ```text
   http://localhost:8080
   ```

## Environment Variables (Optional)

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `8080` | Server port |
| `MONGO_URL` | `mongodb://127.0.0.1:27017/cinespot` | MongoDB connection string |
| `SESSION_SECRET` | `cinespot_secret_key_2026` | Secret used to sign auth cookies |
| `ADMIN_USER` | `admin` | Admin dashboard username |
| `ADMIN_PASS` | `admin123` | Admin dashboard password |

## Demo Credentials

- **User**: `demo@cinespot.com` / `Demo@123` (or create a new account on `/auth`)
- **Admin (`/admin`)**: `admin` / `admin123`

## Key Routes

### Pages
- `GET /` — Homepage
- `GET /movies` — Movie catalogue
- `GET /movies/:id` — Movie details
- `GET /auth` — Sign In / Sign Up
- `GET /show-selection` — Choose theatre, date, and showtime *(login required)*
- `GET /seats` — Seat selection *(login required)*
- `GET /payment` — Simulated payment *(login required)*
- `GET /ticket` — Digital ticket view *(login required)*
- `GET /bookings` — User booking history *(login required)*
- `GET /profile` — User profile *(login required)*
- `GET /admin` — Admin dashboard

### API (`/api`)
- `GET /api/bootstrap` — Initial movies, theatres, shows, and auth status
- `GET /api/movies`, `GET /api/movies/:id` — Movie queries (plus `POST`, `PUT`, `DELETE` for admin)
- `GET /api/theatres`, `GET /api/shows`, `GET /api/showtimes` — Theatres and showtimes (plus admin CRUD)
- `GET /api/seats` — Booked seats for a show key
- `GET /api/bookings`, `GET /api/bookings/:id`, `POST /api/bookings` — User bookings
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` — Authentication
- `PUT /api/users/profile` — Update logged-in user's name and phone
- `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/status`, `GET /api/admin/bookings`, `PATCH /api/admin/bookings/:id`, `GET /api/admin/users`, `POST /api/admin/reset` — Admin operations
