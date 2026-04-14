-- Parking Pro Database Schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
    uid TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT,
    role TEXT CHECK(role IN ('admin', 'employee', 'user')) DEFAULT 'user',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Parking Spots table
CREATE TABLE IF NOT EXISTS spots (
    id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    status TEXT CHECK(status IN ('available', 'occupied', 'reserved', 'maintenance', 'ev-free')) DEFAULT 'available',
    category TEXT CHECK(category IN ('standard', 'ev-charging', 'disabled', 'premium')) DEFAULT 'standard',
    floor INTEGER NOT NULL,
    section TEXT,
    hourlyRate REAL DEFAULT 0,
    note TEXT,
    currentReservationId TEXT
);

-- Reservations table
CREATE TABLE IF NOT EXISTS reservations (
    id TEXT PRIMARY KEY,
    spotId TEXT NOT NULL,
    userId TEXT NOT NULL,
    startTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    endTime DATETIME,
    status TEXT CHECK(status IN ('active', 'completed', 'cancelled')) DEFAULT 'active',
    createdBy TEXT,
    FOREIGN KEY (spotId) REFERENCES spots(id),
    FOREIGN KEY (userId) REFERENCES users(uid),
    FOREIGN KEY (createdBy) REFERENCES users(uid)
);

-- Vehicles table
CREATE TABLE IF NOT EXISTS vehicles (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    make TEXT NOT NULL,
    model TEXT NOT NULL,
    plate TEXT NOT NULL,
    color TEXT NOT NULL,
    isDefault BOOLEAN DEFAULT 0,
    FOREIGN KEY (userId) REFERENCES users(uid)
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    amount REAL NOT NULL,
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT CHECK(status IN ('completed', 'pending', 'failed')) DEFAULT 'completed',
    description TEXT,
    type TEXT CHECK(type IN ('payment', 'refund')) DEFAULT 'payment',
    FOREIGN KEY (userId) REFERENCES users(uid)
);

-- Watches table
CREATE TABLE IF NOT EXISTS watches (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    spotId TEXT,
    category TEXT,
    active BOOLEAN DEFAULT 1,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(uid),
    FOREIGN KEY (spotId) REFERENCES spots(id)
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL,
    spotId TEXT,
    read BOOLEAN DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(uid),
    FOREIGN KEY (spotId) REFERENCES spots(id)
);

-- CMS Screens table
CREATE TABLE IF NOT EXISTS screens (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    imageUrl TEXT,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedBy TEXT,
    FOREIGN KEY (updatedBy) REFERENCES users(uid)
);
