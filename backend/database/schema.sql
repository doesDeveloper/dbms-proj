-- ============================================================
-- BookMyShow Clone - PostgreSQL Database Schema
-- Run this file once to setup everything
-- ============================================================

-- Drop database if exists and create fresh
DROP DATABASE IF EXISTS bookmyshow;
CREATE DATABASE bookmyshow;

-- Connect to the database
\c bookmyshow;

-- ============================================================
-- DROP TABLES (clean reset, order matters due to FK)
-- ============================================================

DROP TABLE IF EXISTS booking_seats CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS seats CASCADE;
DROP TABLE IF EXISTS shows CASCADE;
DROP TABLE IF EXISTS theaters CASCADE;
DROP TABLE IF EXISTS movies CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================================
-- TABLE: users
-- ============================================================

CREATE TABLE users (
    user_id     SERIAL PRIMARY KEY,
    name        VARCHAR(100)  NOT NULL,
    email       VARCHAR(100)  NOT NULL UNIQUE,
    password    VARCHAR(255)  NOT NULL,
    phone       VARCHAR(15),
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE: movies
-- ============================================================

CREATE TABLE movies (
    movie_id        SERIAL PRIMARY KEY,
    title           VARCHAR(255) NOT NULL,
    description     TEXT,
    genre           VARCHAR(100),
    language        VARCHAR(50),
    duration_min    INTEGER NOT NULL,
    release_date    DATE,
    rating          DECIMAL(3,1) DEFAULT 0.0,
    poster_url      VARCHAR(500),
    is_active       BOOLEAN DEFAULT TRUE
);

-- ============================================================
-- TABLE: theaters
-- ============================================================

CREATE TABLE theaters (
    theater_id   SERIAL PRIMARY KEY,
    name         VARCHAR(255) NOT NULL,
    city         VARCHAR(100) NOT NULL,
    address      VARCHAR(500),
    total_rows   INTEGER NOT NULL,
    seats_per_row INTEGER NOT NULL
);

-- ============================================================
-- TABLE: shows
-- ============================================================

CREATE TABLE shows (
    show_id         SERIAL PRIMARY KEY,
    movie_id        INTEGER NOT NULL,
    theater_id      INTEGER NOT NULL,
    show_date       DATE NOT NULL,
    show_time       TIME NOT NULL,
    price           DECIMAL(10,2) NOT NULL,
    total_seats     INTEGER NOT NULL,
    booked_seats    INTEGER DEFAULT 0,

    FOREIGN KEY (movie_id)   REFERENCES movies(movie_id)   ON DELETE CASCADE,
    FOREIGN KEY (theater_id) REFERENCES theaters(theater_id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE: seats
-- ============================================================

CREATE TABLE seats (
    seat_id     SERIAL PRIMARY KEY,
    show_id     INTEGER NOT NULL,
    row_label   CHAR(1) NOT NULL,
    seat_no     INTEGER NOT NULL,
    seat_code   VARCHAR(5) NOT NULL,
    is_booked   BOOLEAN DEFAULT FALSE,

    FOREIGN KEY (show_id) REFERENCES shows(show_id) ON DELETE CASCADE,
    UNIQUE (show_id, seat_code)
);

-- ============================================================
-- TABLE: bookings
-- ============================================================

CREATE TYPE booking_status AS ENUM ('confirmed', 'cancelled');

CREATE TABLE bookings (
    booking_id      SERIAL PRIMARY KEY,
    user_id         INTEGER NOT NULL,
    show_id         INTEGER NOT NULL,
    num_seats       INTEGER NOT NULL,
    total_amount    DECIMAL(10,2) NOT NULL,
    status          booking_status DEFAULT 'confirmed',
    booked_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (show_id) REFERENCES shows(show_id) ON DELETE CASCADE
);

-- ============================================================
-- TABLE: booking_seats  (junction table)
-- ============================================================

CREATE TABLE booking_seats (
    id          SERIAL PRIMARY KEY,
    booking_id  INTEGER NOT NULL,
    seat_id     INTEGER NOT NULL,

    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE,
    FOREIGN KEY (seat_id)    REFERENCES seats(seat_id)       ON DELETE CASCADE,
    UNIQUE (booking_id, seat_id)
);


-- ============================================================
-- SEED DATA: movies
-- ============================================================

INSERT INTO movies 
    (title, description, genre, language, duration_min, release_date, rating, poster_url)
VALUES
(
    'Pathaan',
    'An Indian spy takes on the might of a rogue mercenary organisation called SIDDHANT.',
    'Action',
    'Hindi',
    146,
    '2023-01-25',
    5.9,
    'https://upload.wikimedia.org/wikipedia/en/8/84/Pathaan_film_poster.jpg'
),
(
    'Jawan',
    'A high-octane action thriller that explores the emotional journey of a man who is set to rectify the wrongs in society.',
    'Action',
    'Hindi',
    169,
    '2023-09-07',
    7.0,
    'https://upload.wikimedia.org/wikipedia/en/3/36/Jawan_poster.jpeg'
),
(
    'Animal',
    'A son is willing to go to any extent for his father who he feels has always neglected him.',
    'Action',
    'Hindi',
    201,
    '2023-12-01',
    6.5,
    'https://upload.wikimedia.org/wikipedia/en/4/4b/Animal_%282023_film%29.jpg'
),
(
    'Oppenheimer',
    'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.',
    'Biography',
    'English',
    180,
    '2023-07-21',
    8.6,
    'https://upload.wikimedia.org/wikipedia/en/4/4b/Oppenheimer_%28film%29.jpg'
),
(
    'Dunki',
    'A group of friends take a long and arduous route to illegally enter the United Kingdom.',
    'Drama',
    'Hindi',
    161,
    '2023-12-21',
    5.7,
    'https://upload.wikimedia.org/wikipedia/en/b/b3/Dunki_film_poster.jpeg'
),
(
    'Salaar',
    'A fierce, ruthless warrior is torn between keeping a promise made to his childhood friend and following his own violent nature.',
    'Action',
    'Telugu',
    175,
    '2023-12-22',
    7.1,
    'https://upload.wikimedia.org/wikipedia/en/d/df/Salaar_poster.jpg'
);


-- ============================================================
-- SEED DATA: theaters
-- ============================================================

INSERT INTO theaters
    (name, city, address, total_rows, seats_per_row)
VALUES
('PVR: Phoenix Marketcity',    'Bengaluru', 'Whitefield Main Rd, Mahadevapura',          8, 10),
('INOX: Forum Mall',           'Bengaluru', 'Hosur Rd, Koramangala, Bengaluru',           7, 10),
('Cinepolis: Orion Mall',      'Bengaluru', 'Dr Rajkumar Rd, Rajajinagar, Bengaluru',     6, 10),
('PVR: Oberoi Mall',           'Mumbai',    'Goregaon East, Mumbai',                      8, 10),
('INOX: R-City Mall',          'Mumbai',    'LBS Marg, Ghatkopar West, Mumbai',           7, 10),
('Cinepolis: Fun Republic',    'Mumbai',    'New Link Rd, Andheri West, Mumbai',          6, 10);


-- ============================================================
-- SEED DATA: shows
-- ============================================================

INSERT INTO shows
    (movie_id, theater_id, show_date, show_time, price, total_seats, booked_seats)
VALUES

-- Pathaan (movie_id=1) - Bengaluru
(1, 1, CURRENT_DATE, '10:00:00', 220.00, 80, 0),
(1, 1, CURRENT_DATE, '14:00:00', 220.00, 80, 0),
(1, 1, CURRENT_DATE, '18:00:00', 250.00, 80, 0),
(1, 2, CURRENT_DATE, '11:00:00', 200.00, 70, 0),
(1, 2, CURRENT_DATE, '19:00:00', 200.00, 70, 0),

-- Pathaan - Mumbai
(1, 4, CURRENT_DATE, '10:30:00', 230.00, 80, 0),
(1, 5, CURRENT_DATE, '15:00:00', 210.00, 70, 0),

-- Jawan (movie_id=2) - Bengaluru
(2, 1, CURRENT_DATE, '12:00:00', 230.00, 80, 0),
(2, 2, CURRENT_DATE, '16:00:00', 210.00, 70, 0),
(2, 3, CURRENT_DATE, '20:00:00', 200.00, 60, 0),

-- Jawan - Mumbai
(2, 4, CURRENT_DATE, '11:30:00', 240.00, 80, 0),
(2, 6, CURRENT_DATE, '17:00:00', 190.00, 60, 0),

-- Animal (movie_id=3) - Bengaluru
(3, 1, CURRENT_DATE, '09:30:00', 200.00, 80, 0),
(3, 3, CURRENT_DATE, '13:30:00', 180.00, 60, 0),
(3, 2, CURRENT_DATE, '21:00:00', 210.00, 70, 0),

-- Animal - Mumbai
(3, 5, CURRENT_DATE, '10:00:00', 220.00, 70, 0),
(3, 4, CURRENT_DATE, '18:30:00', 250.00, 80, 0),

-- Oppenheimer (movie_id=4) - Bengaluru
(4, 2, CURRENT_DATE, '10:00:00', 250.00, 70, 0),
(4, 3, CURRENT_DATE, '14:30:00', 230.00, 60, 0),

-- Oppenheimer - Mumbai
(4, 4, CURRENT_DATE, '12:30:00', 260.00, 80, 0),
(4, 6, CURRENT_DATE, '16:30:00', 240.00, 60, 0),

-- Dunki (movie_id=5)
(5, 1, CURRENT_DATE, '11:00:00', 200.00, 80, 0),
(5, 5, CURRENT_DATE, '15:30:00', 210.00, 70, 0),

-- Salaar (movie_id=6)
(6, 3, CURRENT_DATE, '17:00:00', 190.00, 60, 0),
(6, 6, CURRENT_DATE, '20:30:00', 200.00, 60, 0);


-- ============================================================
-- FUNCTION: generate seats for a show
-- ============================================================

CREATE OR REPLACE FUNCTION generate_seats(
    p_show_id    INTEGER,
    p_rows       INTEGER,
    p_per_row    INTEGER
)
RETURNS VOID AS $$
DECLARE
    r INTEGER := 1;
    s INTEGER;
    row_label CHAR(1);
    seat_code VARCHAR(5);
BEGIN
    WHILE r <= p_rows LOOP
        row_label := CHR(64 + r);  -- 1=A, 2=B, 3=C ...
        s := 1;

        WHILE s <= p_per_row LOOP
            seat_code := row_label || s;

            INSERT INTO seats (show_id, row_label, seat_no, seat_code, is_booked)
            VALUES (p_show_id, row_label, s, seat_code, FALSE);

            s := s + 1;
        END LOOP;

        r := r + 1;
    END LOOP;
END;
$$ LANGUAGE plpgsql;


-- ============================================================
-- CALL FUNCTION: generate seats for every show
-- ============================================================

-- Pathaan Bengaluru
SELECT generate_seats(1,  8, 10);
SELECT generate_seats(2,  8, 10);
SELECT generate_seats(3,  8, 10);
SELECT generate_seats(4,  7, 10);
SELECT generate_seats(5,  7, 10);

-- Pathaan Mumbai
SELECT generate_seats(6,  8, 10);
SELECT generate_seats(7,  7, 10);

-- Jawan Bengaluru
SELECT generate_seats(8,  8, 10);
SELECT generate_seats(9,  7, 10);
SELECT generate_seats(10, 6, 10);

-- Jawan Mumbai
SELECT generate_seats(11, 8, 10);
SELECT generate_seats(12, 6, 10);

-- Animal Bengaluru
SELECT generate_seats(13, 8, 10);
SELECT generate_seats(14, 6, 10);
SELECT generate_seats(15, 7, 10);

-- Animal Mumbai
SELECT generate_seats(16, 7, 10);
SELECT generate_seats(17, 8, 10);

-- Oppenheimer Bengaluru
SELECT generate_seats(18, 7, 10);
SELECT generate_seats(19, 6, 10);

-- Oppenheimer Mumbai
SELECT generate_seats(20, 8, 10);
SELECT generate_seats(21, 6, 10);

-- Dunki
SELECT generate_seats(22, 8, 10);
SELECT generate_seats(23, 7, 10);

-- Salaar
SELECT generate_seats(24, 6, 10);
SELECT generate_seats(25, 6, 10);


-- ============================================================
-- SEED DATA: sample users (password = "password123")
-- bcrypt hash of "password123" with salt rounds 10
-- ============================================================

INSERT INTO users (name, email, password, phone) VALUES
(
    'Rahul Sharma',
    'rahul@example.com',
    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    '9876543210'
),
(
    'Priya Singh',
    'priya@example.com',
    '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    '9123456789'
);


-- ============================================================
-- CREATE INDEXES for better performance
-- ============================================================

CREATE INDEX idx_shows_movie_id ON shows(movie_id);
CREATE INDEX idx_shows_theater_id ON shows(theater_id);
CREATE INDEX idx_shows_date ON shows(show_date);
CREATE INDEX idx_seats_show_id ON seats(show_id);
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_show_id ON bookings(show_id);


-- ============================================================
-- VERIFY (run these SELECT queries to check everything)
-- ============================================================

SELECT 'USERS' AS tbl, COUNT(*) AS total FROM users
UNION ALL
SELECT 'MOVIES', COUNT(*) FROM movies
UNION ALL
SELECT 'THEATERS', COUNT(*) FROM theaters
UNION ALL
SELECT 'SHOWS', COUNT(*) FROM shows
UNION ALL
SELECT 'SEATS', COUNT(*) FROM seats
UNION ALL
SELECT 'BOOKINGS', COUNT(*) FROM bookings;