function pad(n) {
    return String(n).padStart(2, "0");
}

function dateISO(offset = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const addMovies = [
    {
        slug: "kahaani-2",
        name: "Kahaani 2",
        genre: ["Mystery", "Thriller"],
        movieUrl: "https://cinespot.local/stream/kahaani-2",
        language: "Hindi",
        duration: "2h 03m",
        releaseDate: new Date("2016-12-02"),
        rating: 6.7,
        cast: ["Vidya Balan", "Arjun Rampal", "Jugal Hansraj"],
        director: "Sujoy Ghosh",
        status: "Now Showing",
        poster: "/assets/posters/kahaani-2.svg",
        description: "A quiet schoolteacher's life unravels when her daughter is kidnapped, pulling her into a dangerous hunt for the truth."
    },
    {
        slug: "past-lives",
        name: "Past Lives",
        genre: ["Drama", "Romance"],
        movieUrl: "https://cinespot.local/stream/past-lives",
        language: "English",
        duration: "1h 46m",
        releaseDate: new Date("2023-06-23"),
        rating: 7.8,
        cast: ["Greta Lee", "Teo Yoo", "John Magaro"],
        director: "Celine Song",
        status: "Coming Soon",
        poster: "/assets/posters/past-lives.svg",
        description: "Two childhood friends, separated by emigration, reunite decades later in New York and face love, destiny and the lives not lived."
    },
    {
        slug: "trapped",
        name: "Trapped",
        genre: ["Drama", "Survival", "Thriller"],
        movieUrl: "https://cinespot.local/stream/trapped",
        language: "Hindi",
        duration: "1h 45m",
        releaseDate: new Date("2017-03-17"),
        rating: 7.6,
        cast: ["Rajkummar Rao", "Geetanjali Thapa"],
        director: "Vikramaditya Motwane",
        status: "Now Showing",
        poster: "/assets/posters/trapped.svg",
        description: "A young man accidentally locks himself inside an abandoned high-rise flat with no food, water or power and must fight to survive."
    },
    {
        slug: "ex-machina",
        name: "Ex Machina",
        genre: ["Drama", "Sci-Fi", "Thriller"],
        movieUrl: "https://cinespot.local/stream/ex-machina",
        language: "English",
        duration: "1h 48m",
        releaseDate: new Date("2015-04-10"),
        rating: 7.7,
        cast: ["Alicia Vikander", "Domhnall Gleeson", "Oscar Isaac"],
        director: "Alex Garland",
        status: "Now Showing",
        poster: "/assets/posters/ex-machina.svg",
        description: "A young programmer is invited to test the consciousness of an enigmatic humanoid AI built by his reclusive boss."
    },
    {
        slug: "kumbalangi-nights",
        name: "Kumbalangi Nights",
        genre: ["Comedy", "Drama", "Romance"],
        movieUrl: "https://cinespot.local/stream/kumbalangi-nights",
        language: "Malayalam",
        duration: "2h 15m",
        releaseDate: new Date("2019-02-07"),
        rating: 8.5,
        cast: ["Shane Nigam", "Soubin Shahir", "Fahadh Faasil", "Anna Ben"],
        director: "Madhu C. Narayanan",
        status: "Now Showing",
        poster: "/assets/posters/kumbalangi-nights.svg",
        description: "Four estranged brothers in a Kerala fishing village slowly learn to become a family while finding love and healing."
    },
    {
        slug: "everything-everywhere-all-at-once",
        name: "Everything Everywhere All at Once",
        genre: ["Action", "Adventure", "Sci-Fi"],
        movieUrl: "https://cinespot.local/stream/eeaa-o",
        language: "English",
        duration: "2h 19m",
        releaseDate: new Date("2022-04-08"),
        rating: 7.8,
        cast: ["Michelle Yeoh", "Ke Huy Quan", "Stephanie Hsu", "Jamie Lee Curtis"],
        director: "Daniel Kwan",
        status: "Now Showing",
        poster: "/assets/posters/everything-everywhere-all-at-once.svg",
        description: "An overwhelmed laundromat owner is pulled into the multiverse, where she must connect with her alternate selves to save everything."
    },
    {
        slug: "masaan",
        name: "Masaan",
        genre: ["Drama", "Romance"],
        movieUrl: "https://cinespot.local/stream/masaan",
        language: "Hindi",
        duration: "1h 49m",
        releaseDate: new Date("2015-07-24"),
        rating: 8.1,
        cast: ["Richa Chadha", "Vicky Kaushal", "Sanjay Mishra", "Shweta Tripathi"],
        director: "Neeraj Ghaywan",
        status: "Now Showing",
        poster: "/assets/posters/masaan.svg",
        description: "Two intertwined stories of loss, shame and hope unfold along the banks of the Ganges in Varanasi."
    },
    {
        slug: "knives-out",
        name: "Knives Out",
        genre: ["Comedy", "Crime", "Mystery"],
        movieUrl: "https://cinespot.local/stream/knives-out",
        language: "English",
        duration: "2h 10m",
        releaseDate: new Date("2019-11-27"),
        rating: 7.9,
        cast: ["Daniel Craig", "Ana de Armas", "Chris Evans"],
        director: "Rian Johnson",
        status: "Now Showing",
        poster: "/assets/posters/knives-out.svg",
        description: "A master detective investigates the death of a wealthy crime novelist while his eccentric family all have something to hide."
    },
    {
        slug: "jigarthanda-doublex",
        name: "Jigarthanda DoubleX",
        genre: ["Action", "Comedy", "Drama"],
        movieUrl: "https://cinespot.local/stream/jigarthanda-doublex",
        language: "Tamil",
        duration: "2h 52m",
        releaseDate: new Date("2023-11-10"),
        rating: 8.2,
        cast: ["Raghava Lawrence", "S. J. Suryah", "Nimisha Sajayan"],
        director: "Karthik Subbaraj",
        status: "Now Showing",
        poster: "/assets/posters/jigarthanda-doublex.svg",
        description: "An aspiring filmmaker sets out to make a movie about a ruthless 1970s gangster, with unexpected consequences for both."
    },
    {
        slug: "the-prestige",
        name: "The Prestige",
        genre: ["Drama", "Mystery", "Sci-Fi"],
        movieUrl: "https://cinespot.local/stream/the-prestige",
        language: "English",
        duration: "2h 10m",
        releaseDate: new Date("2006-10-20"),
        rating: 8.5,
        cast: ["Hugh Jackman", "Christian Bale", "Scarlett Johansson"],
        director: "Christopher Nolan",
        status: "Now Showing",
        poster: "/assets/posters/the-prestige.svg",
        description: "Two rival magicians in Victorian London wage an escalating war of obsession in pursuit of the perfect illusion."
    },
    {
        slug: "ship-of-theseus",
        name: "Ship of Theseus",
        genre: ["Drama"],
        movieUrl: "https://cinespot.local/stream/ship-of-theseus",
        language: "English",
        duration: "2h 19m",
        releaseDate: new Date("2013-07-19"),
        rating: 8.0,
        cast: ["Aida El-Kashef", "Neeraj Kabi", "Sohum Shah"],
        director: "Anand Gandhi",
        status: "Coming Soon",
        poster: "/assets/posters/ship-of-theseus.svg",
        description: "A photographer, a monk and a stockbroker confront questions of identity and ethics after organ transplants link their lives."
    },
    {
        slug: "prisoners",
        name: "Prisoners",
        genre: ["Crime", "Drama", "Mystery"],
        movieUrl: "https://cinespot.local/stream/prisoners",
        language: "English",
        duration: "2h 33m",
        releaseDate: new Date("2013-09-20"),
        rating: 8.1,
        cast: ["Hugh Jackman", "Jake Gyllenhaal", "Viola Davis"],
        director: "Denis Villeneuve",
        status: "Now Showing",
        poster: "/assets/posters/prisoners.svg",
        description: "When two young girls vanish, a desperate father takes matters into his own hands while a detective races against time."
    },
    {
        slug: "october",
        name: "October",
        genre: ["Drama", "Romance"],
        movieUrl: "https://cinespot.local/stream/october",
        language: "Hindi",
        duration: "1h 55m",
        releaseDate: new Date("2018-04-13"),
        rating: 7.5,
        cast: ["Varun Dhawan", "Banita Sandhu", "Gitanjali Rao"],
        director: "Shoojit Sircar",
        status: "Now Showing",
        poster: "/assets/posters/october.svg",
        description: "A hotel intern's life changes when a colleague falls into a coma, and he devotes himself to her recovery."
    },
    {
        slug: "get-out",
        name: "Get Out",
        genre: ["Horror", "Mystery", "Thriller"],
        movieUrl: "https://cinespot.local/stream/get-out",
        language: "English",
        duration: "1h 44m",
        releaseDate: new Date("2017-02-24"),
        rating: 7.8,
        cast: ["Daniel Kaluuya", "Allison Williams", "Bradley Whitford"],
        director: "Jordan Peele",
        status: "Now Showing",
        poster: "/assets/posters/get-out.svg",
        description: "A young photographer meets his girlfriend's family for a weekend and uncovers a disturbing secret."
    },
    {
        slug: "super-deluxe",
        name: "Super Deluxe",
        genre: ["Comedy", "Crime", "Drama"],
        movieUrl: "https://cinespot.local/stream/super-deluxe",
        language: "Tamil",
        duration: "2h 56m",
        releaseDate: new Date("2019-03-29"),
        rating: 8.3,
        cast: ["Vijay Sethupathi", "Fahadh Faasil", "Samantha Ruth Prabhu"],
        director: "Thiagarajan Kumararaja",
        status: "Now Showing",
        poster: "/assets/posters/super-deluxe.svg",
        description: "Four interwoven stories in Chennai blend dark comedy, crime and surprising humanity."
    },
    {
        slug: "blade-runner-2049",
        name: "Blade Runner 2049",
        genre: ["Action", "Drama", "Sci-Fi"],
        movieUrl: "https://cinespot.local/stream/blade-runner-2049",
        language: "English",
        duration: "2h 44m",
        releaseDate: new Date("2017-10-06"),
        rating: 8.0,
        cast: ["Ryan Gosling", "Harrison Ford", "Ana de Armas"],
        director: "Denis Villeneuve",
        status: "Now Showing",
        poster: "/assets/posters/blade-runner-2049.svg",
        description: "A young blade runner unearths a long-buried secret that could plunge society into chaos and sets out to find a missing legend."
    },
    {
        slug: "udaan",
        name: "Udaan",
        genre: ["Drama"],
        movieUrl: "https://cinespot.local/stream/udaan",
        language: "Hindi",
        duration: "2h 14m",
        releaseDate: new Date("2010-07-16"),
        rating: 8.1,
        cast: ["Rajat Barmecha", "Ronit Roy", "Manjot Singh"],
        director: "Vikramaditya Motwane",
        status: "Coming Soon",
        poster: "/assets/posters/udaan.svg",
        description: "Expelled from boarding school, a teenager returns to a strict father and fights to follow his dream of becoming a writer."
    },
    {
        slug: "the-truman-show",
        name: "The Truman Show",
        genre: ["Comedy", "Drama"],
        movieUrl: "https://cinespot.local/stream/the-truman-show",
        language: "English",
        duration: "1h 43m",
        releaseDate: new Date("1998-06-05"),
        rating: 8.2,
        cast: ["Jim Carrey", "Ed Harris", "Laura Linney"],
        director: "Peter Weir",
        status: "Now Showing",
        poster: "/assets/posters/the-truman-show.svg",
        description: "An insurance salesman slowly discovers that his entire life is a TV show watched by the whole world."
    },
    {
        slug: "laapataa-ladies",
        name: "Laapataa Ladies",
        genre: ["Comedy", "Drama"],
        movieUrl: "https://cinespot.local/stream/laapataa-ladies",
        language: "Hindi",
        duration: "2h 02m",
        releaseDate: new Date("2024-03-01"),
        rating: 8.4,
        cast: ["Nitanshi Goel", "Pratibha Ranta", "Sparsh Shrivastava"],
        director: "Kiran Rao",
        status: "Now Showing",
        poster: "/assets/posters/laapataa-ladies.svg",
        description: "Two brides get swapped on a crowded train in rural India, setting off a funny and heartfelt search."
    },
    {
        slug: "drive-my-car",
        name: "Drive My Car",
        genre: ["Drama"],
        movieUrl: "https://cinespot.local/stream/drive-my-car",
        language: "Japanese",
        duration: "2h 59m",
        releaseDate: new Date("2021-08-20"),
        rating: 7.5,
        cast: ["Hidetoshi Nishijima", "Toko Miura", "Reika Kirishima"],
        director: "Ryusuke Hamaguchi",
        status: "Coming Soon",
        poster: "/assets/posters/drive-my-car.svg",
        description: "A grieving theatre director forms an unexpected bond with his young driver while staging a play in Hiroshima."
    }
];

const theatres = [
    { slug: "cinespot", name: "CineSpot Cinemas", location: "City Mall, Arera Colony, Bhopal", screens: 4 },
    { slug: "pvr", name: "PVR Cinemas", location: "DB Mall, MP Nagar, Bhopal", screens: 5 },
    { slug: "inox", name: "INOX", location: "Aashima Mall, Hoshangabad Road, Bhopal", screens: 4 },
    { slug: "moviemax", name: "MovieMax", location: "Ashoka Garden, Bhopal", screens: 3 }
];

function getSeedShows() {
    return [
        { movieId: "kumbalangi-nights", theatreId: "cinespot", screen: 1, date: dateISO(1), time: "7:30 PM", prices: { premium: 350, standard: 250, economy: 170 } },
        { movieId: "the-prestige", theatreId: "pvr", screen: 2, date: dateISO(1), time: "4:30 PM", prices: { premium: 320, standard: 230, economy: 160 } },
        { movieId: "knives-out", theatreId: "inox", screen: 3, date: dateISO(2), time: "1:30 PM", prices: { premium: 300, standard: 220, economy: 150 } },
        { movieId: "laapataa-ladies", theatreId: "moviemax", screen: 1, date: dateISO(2), time: "10:00 AM", prices: { premium: 280, standard: 200, economy: 140 } }
    ];
}

function getSeedUsers(hashPassword) {
    return [
        { name: "Demo User", email: "demo@cinespot.com", phone: "9876543210", passwordHash: hashPassword("Demo@123"), role: "user", joined: dateISO(-30) },
        { name: "Priya Sharma", email: "priya@example.com", phone: "9811122233", passwordHash: hashPassword("Priya@123"), role: "user", joined: dateISO(-20) },
        { name: "Rohan Verma", email: "rohan@example.com", phone: "9822233344", passwordHash: hashPassword("Rohan@123"), role: "user", joined: dateISO(-12) }
    ];
}

function getSeedBookings() {
    const feePerTicket = 20;
    const makeBooking = (id, u, mv, mvName, th, thName, scr, off, time, seats, total, method) => {
        const d = dateISO(off);
        const fee = seats.length * feePerTicket;
        return {
            bookingId: id,
            userEmail: u.email,
            userName: u.name,
            movieId: mv,
            movieName: mvName,
            theatreId: th,
            theatreName: thName,
            screen: scr,
            date: d,
            time,
            seats,
            ticketAmount: total - fee,
            fee,
            total,
            status: "Confirmed",
            paymentMethod: method,
            showKey: [mv, th, scr, d, time].join("|"),
            sample: true
        };
    };

    return [
        makeBooking("CSDEMO001", { email: "priya@example.com", name: "Priya Sharma" }, "kumbalangi-nights", "Kumbalangi Nights", "cinespot", "CineSpot Cinemas", 1, 1, "7:30 PM", ["A3", "A4"], 740, "UPI"),
        makeBooking("CSDEMO002", { email: "rohan@example.com", name: "Rohan Verma" }, "the-prestige", "The Prestige", "pvr", "PVR Cinemas", 2, 1, "4:30 PM", ["C5", "C6", "C7"], 750, "Card"),
        makeBooking("CSDEMO003", { email: "priya@example.com", name: "Priya Sharma" }, "knives-out", "Knives Out", "inox", "INOX", 3, 2, "1:30 PM", ["E1"], 170, "UPI")
    ];
}

module.exports = {
    movie: addMovies,
    theatres,
    getSeedShows,
    getSeedUsers,
    getSeedBookings
};
