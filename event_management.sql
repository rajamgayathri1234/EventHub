-- =====================================
-- EVENTHUB DATABASE
-- AI-Powered Event Management System
-- =====================================

CREATE DATABASE IF NOT EXISTS event_management_db;

USE event_management_db;


-- =====================================
-- USERS TABLE
-- =====================================

CREATE TABLE IF NOT EXISTS users (

    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(150) UNIQUE NOT NULL,

    hashed_password VARCHAR(255) NOT NULL,

    role ENUM(
        'participant',
        'organizer'
    ) NOT NULL,

    is_active BOOLEAN DEFAULT TRUE

);


-- =====================================
-- EVENTS TABLE
-- =====================================

CREATE TABLE IF NOT EXISTS events (

    id INT AUTO_INCREMENT PRIMARY KEY,

    organizer_id INT NOT NULL,

    title VARCHAR(150) NOT NULL,

    description TEXT NOT NULL,

    category VARCHAR(100) NOT NULL,

    event_date DATE NOT NULL,

    event_time TIME NOT NULL,

    location VARCHAR(255) NOT NULL,

    total_seats INT NOT NULL
        CHECK(total_seats > 0),

    image_url VARCHAR(1000),

    status ENUM(
        'ACTIVE',
        'CANCELLED'
    ) DEFAULT 'ACTIVE',

    ticket_price DECIMAL(10,2) NOT NULL
        DEFAULT 0.00
        CHECK(ticket_price >= 0),

    FOREIGN KEY (organizer_id)
        REFERENCES users(id)

);


-- =====================================
-- BOOKINGS TABLE
-- =====================================

CREATE TABLE IF NOT EXISTS bookings (

    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,

    event_id INT NOT NULL,

    booking_date TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP,

    status ENUM(
        'CONFIRMED',
        'CANCELLED'
    ) DEFAULT 'CONFIRMED',

    quantity INT NOT NULL
        DEFAULT 1
        CHECK(quantity > 0),

    total_amount DECIMAL(12,2) NOT NULL
        DEFAULT 0.00
        CHECK(total_amount >= 0),

    payment_status ENUM(
        'NOT_REQUIRED',
        'PENDING',
        'PAID',
        'FAILED',
        'DEMO'
    ) NOT NULL DEFAULT 'NOT_REQUIRED',

    ticket_code VARCHAR(100) UNIQUE,

    UNIQUE(user_id, event_id),

    FOREIGN KEY (user_id)
        REFERENCES users(id),

    FOREIGN KEY (event_id)
        REFERENCES events(id)

);