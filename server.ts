import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

// Global error handlers
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('UNHANDLED REJECTION at:', promise, 'reason:', reason);
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "parking-pro-secret-key";
const DB_PATH = path.join(__dirname, "database.sqlite");

async function startServer() {
  const app = express();
  const PORT = 3000;

  console.log("Starting server initialization...");
  
  // Request logging middleware
  app.use((req, res, next) => {
    if (req.url.startsWith('/api')) {
      console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    }
    next();
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.use(cors());
  app.use(express.json());

  // Initialize Database
  console.log("Initializing database with better-sqlite3...");
  let db: any;
  try {
    db = new Database(DB_PATH);
    console.log("Database connection opened.");

    const schemaPath = path.join(__dirname, "schema.sql");
    if (fs.existsSync(schemaPath)) {
      console.log("Reading schema.sql...");
      const schema = fs.readFileSync(schemaPath, "utf8");
      db.exec(schema);
      console.log("Schema executed successfully.");

      // Migration: Add createdBy to reservations if it doesn't exist
      try {
        db.prepare("ALTER TABLE reservations ADD COLUMN createdBy TEXT").run();
        console.log("Migration: Added createdBy column to reservations table.");
      } catch (e) {
        // Column likely already exists
      }
    } else {
      console.warn("schema.sql not found, skipping schema execution.");
    }
  } catch (err) {
    console.error("Critical error during database initialization:", err);
    process.exit(1);
  }

  // Middleware for Auth
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  };

  // Auth Routes
  app.post("/api/auth/register", async (req, res) => {
    const { email, password, name, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const uid = `user_${Date.now()}`;

    try {
      db.prepare(
        "INSERT INTO users (uid, email, password, name, role) VALUES (?, ?, ?, ?, ?)"
      ).run(uid, email, hashedPassword, name, role || 'user');
      
      const token = jwt.sign({ uid, email, role: role || 'user' }, JWT_SECRET);
      res.json({ token, user: { uid, email, name, role: role || 'user' } });
    } catch (e) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ uid: user.uid, email: user.email, role: user.role }, JWT_SECRET);
    res.json({ token, user: { uid: user.uid, email: user.email, name: user.name, role: user.role } });
  });

  app.get("/api/auth/me", authenticateToken, async (req: any, res) => {
    const user = db.prepare("SELECT uid, email, name, role FROM users WHERE uid = ?").get(req.user.uid);
    res.json(user);
  });

  // Spots Routes
  app.get("/api/spots", async (req, res) => {
    const spots = db.prepare("SELECT * FROM spots").all();
    res.json(spots);
  });

  app.get("/api/spots/:id", async (req, res) => {
    const spot = db.prepare("SELECT * FROM spots WHERE id = ?").get(req.params.id);
    res.json(spot);
  });

  app.post("/api/spots", authenticateToken, async (req: any, res) => {
    if (req.user.role === 'user') return res.sendStatus(403);
    const { id, label, category, floor, section, hourlyRate, note } = req.body;
    try {
      db.prepare(
        "INSERT INTO spots (id, label, status, category, floor, section, hourlyRate, note) VALUES (?, ?, 'available', ?, ?, ?, ?, ?)"
      ).run(id, label, category, floor, section, hourlyRate, note);
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to create spot" });
    }
  });

  // Helper to notify users when a spot becomes available
  const checkWatchesAndNotify = (spotId: string, category: string, label: string) => {
    const activeWatches = db.prepare(`
      SELECT * FROM watches 
      WHERE active = 1 AND (spotId = ? OR category = ?)
    `).all(spotId, category);

    for (const watch of activeWatches) {
      const id = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      db.prepare(`
        INSERT INTO notifications (id, userId, title, message, type, spotId)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        id,
        watch.userId,
        "Spot Available!",
        `Parking spot ${label} is now available.`,
        "availability",
        spotId
      );
      
      // Optionally deactivate the watch after notification
      db.prepare("UPDATE watches SET active = 0 WHERE id = ?").run(watch.id);
    }
  };

  app.patch("/api/spots/:id", authenticateToken, async (req: any, res) => {
    if (req.user.role === 'user') return res.sendStatus(403);
    const { status, currentReservationId, label, category, floor, section, hourlyRate, note } = req.body;
    
    const updates: string[] = [];
    const params: any[] = [];

    if (status !== undefined) { updates.push("status = ?"); params.push(status); }
    if (currentReservationId !== undefined) { updates.push("currentReservationId = ?"); params.push(currentReservationId); }
    if (label !== undefined) { updates.push("label = ?"); params.push(label); }
    if (category !== undefined) { updates.push("category = ?"); params.push(category); }
    if (floor !== undefined) { updates.push("floor = ?"); params.push(floor); }
    if (section !== undefined) { updates.push("section = ?"); params.push(section); }
    if (hourlyRate !== undefined) { updates.push("hourlyRate = ?"); params.push(hourlyRate); }
    if (note !== undefined) { updates.push("note = ?"); params.push(note); }

    if (updates.length === 0) return res.json({ success: true });

    params.push(req.params.id);
    db.prepare(`UPDATE spots SET ${updates.join(", ")} WHERE id = ?`).run(...params);
    
    // Check for watches if status changed to available
    if (status === 'available' || status === 'ev-free') {
      const spot = db.prepare("SELECT label, category FROM spots WHERE id = ?").get(req.params.id);
      if (spot) {
        checkWatchesAndNotify(req.params.id, spot.category, spot.label);
      }
    }
    
    res.json({ success: true });
  });

  // Reservations Routes
  app.get("/api/reservations", authenticateToken, async (req: any, res) => {
    let reservations;
    if (req.user.role === 'admin' || req.user.role === 'employee') {
      reservations = db.prepare(`
        SELECT r.*, u.name as userName, u.email as userEmail 
        FROM reservations r 
        JOIN users u ON r.userId = u.uid 
        ORDER BY r.startTime DESC
      `).all();
    } else {
      reservations = db.prepare("SELECT * FROM reservations WHERE userId = ? ORDER BY startTime DESC").all(req.user.uid);
    }
    res.json(reservations);
  });

  app.post("/api/reservations", authenticateToken, async (req: any, res) => {
    const { spotId, userId } = req.body;
    const id = `res_${Date.now()}`;
    
    // If userId is provided, only employees can reserve for others
    const targetUserId = (userId && req.user.role === 'employee') ? userId : req.user.uid;
    const createdBy = (userId && req.user.role === 'employee') ? req.user.uid : null;

    const runTransaction = db.transaction(() => {
      db.prepare(
        "INSERT INTO reservations (id, spotId, userId, status, createdBy) VALUES (?, ?, ?, 'active', ?)"
      ).run(id, spotId, targetUserId, createdBy);
      
      db.prepare(
        "UPDATE spots SET status = 'reserved', currentReservationId = ? WHERE id = ?"
      ).run(id, spotId);
    });

    try {
      runTransaction();
      res.json({ id });
    } catch (e) {
      res.status(500).json({ error: "Failed to create reservation" });
    }
  });

  app.patch("/api/reservations/:id/cancel", authenticateToken, async (req: any, res) => {
    console.log(`Attempting to cancel reservation: ${req.params.id} by user: ${req.user.uid}`);
    const reservation = db.prepare("SELECT * FROM reservations WHERE id = ?").get(req.params.id);
    
    if (!reservation) {
      console.warn(`Reservation not found: ${req.params.id}`);
      return res.status(404).json({ error: "Reservation not found" });
    }
    
    if (reservation.userId !== req.user.uid && req.user.role === 'user') {
      console.warn(`Unauthorized cancellation attempt: User ${req.user.uid} tried to cancel reservation ${req.params.id} owned by ${reservation.userId}`);
      return res.status(403).json({ error: "Unauthorized" });
    }

    const cancelTransaction = db.transaction(() => {
      db.prepare(
        "UPDATE reservations SET status = 'cancelled', endTime = CURRENT_TIMESTAMP WHERE id = ?"
      ).run(req.params.id);
      
      const spot = db.prepare("SELECT category FROM spots WHERE id = ?").get(reservation.spotId);
      const newStatus = spot.category === 'ev-charging' ? 'ev-free' : 'available';
      
      db.prepare(
        "UPDATE spots SET status = ?, currentReservationId = NULL WHERE id = ?"
      ).run(newStatus, reservation.spotId);
    });

    try {
      cancelTransaction();
      
      // Notify watchers
      const spot = db.prepare("SELECT label, category FROM spots WHERE id = ?").get(reservation.spotId);
      if (spot) {
        checkWatchesAndNotify(reservation.spotId, spot.category, spot.label);
      }

      console.log(`Reservation ${req.params.id} cancelled successfully.`);
      res.json({ success: true });
    } catch (e) {
      console.error(`Failed to cancel reservation ${req.params.id}:`, e);
      res.status(500).json({ error: "Failed to cancel reservation" });
    }
  });

  // Vehicles Routes
  app.get("/api/vehicles", authenticateToken, async (req: any, res) => {
    const vehicles = db.prepare("SELECT * FROM vehicles WHERE userId = ?").all(req.user.uid);
    res.json(vehicles);
  });

  app.post("/api/vehicles", authenticateToken, async (req: any, res) => {
    const { make, model, plate, color, isDefault } = req.body;
    const id = `veh_${Date.now()}`;
    
    if (isDefault) {
      db.prepare("UPDATE vehicles SET isDefault = 0 WHERE userId = ?").run(req.user.uid);
    }

    db.prepare(
      "INSERT INTO vehicles (id, userId, make, model, plate, color, isDefault) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(id, req.user.uid, make, model, plate, color, isDefault ? 1 : 0);
    
    res.json({ id });
  });

  app.delete("/api/vehicles/:id", authenticateToken, async (req: any, res) => {
    db.prepare("DELETE FROM vehicles WHERE id = ? AND userId = ?").run(req.params.id, req.user.uid);
    res.json({ success: true });
  });

  app.patch("/api/vehicles/:id/default", authenticateToken, async (req: any, res) => {
    db.prepare("UPDATE vehicles SET isDefault = 0 WHERE userId = ?").run(req.user.uid);
    db.prepare("UPDATE vehicles SET isDefault = 1 WHERE id = ? AND userId = ?").run(req.params.id, req.user.uid);
    res.json({ success: true });
  });

  // Transactions Routes
  app.get("/api/transactions", authenticateToken, async (req: any, res) => {
    const transactions = db.prepare("SELECT * FROM transactions WHERE userId = ? ORDER BY date DESC").all(req.user.uid);
    res.json(transactions);
  });

  app.post("/api/transactions", authenticateToken, async (req: any, res) => {
    const { amount, description, type, status, userId } = req.body;
    const id = `tx_${Date.now()}`;
    const targetUserId = (userId && req.user.role === 'employee') ? userId : req.user.uid;
    try {
      db.prepare(
        "INSERT INTO transactions (id, userId, amount, description, type, status) VALUES (?, ?, ?, ?, ?, ?)"
      ).run(id, targetUserId, amount, description, type || 'payment', status || 'completed');
      res.json({ id });
    } catch (e) {
      res.status(500).json({ error: "Failed to create transaction" });
    }
  });

  // Notifications Routes
  app.get("/api/notifications", authenticateToken, async (req: any, res) => {
    const notifications = db.prepare("SELECT * FROM notifications WHERE userId = ? ORDER BY createdAt DESC").all(req.user.uid);
    res.json(notifications);
  });

  app.patch("/api/notifications/:id/read", authenticateToken, async (req: any, res) => {
    db.prepare("UPDATE notifications SET read = 1 WHERE id = ? AND userId = ?").run(req.params.id, req.user.uid);
    res.json({ success: true });
  });

  // Watches Routes
  app.get("/api/watches", authenticateToken, async (req: any, res) => {
    const watches = db.prepare("SELECT * FROM watches WHERE userId = ? AND active = 1").all(req.user.uid);
    res.json(watches);
  });

  app.post("/api/watches", authenticateToken, async (req: any, res) => {
    const { spotId, category } = req.body;
    const id = `watch_${Date.now()}`;
    db.prepare(
      "INSERT INTO watches (id, userId, spotId, category, active) VALUES (?, ?, ?, ?, 1)"
    ).run(id, req.user.uid, spotId || null, category || null);
    res.json({ id });
  });

  app.delete("/api/watches/:id", authenticateToken, async (req: any, res) => {
    db.prepare("UPDATE watches SET active = 0 WHERE id = ? AND userId = ?").run(req.params.id, req.user.uid);
    res.json({ success: true });
  });

  // Users Routes (Employee lookup)
  app.get("/api/users", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'employee' && req.user.role !== 'admin') {
      return res.sendStatus(403);
    }
    const users = db.prepare("SELECT uid, email, name, role FROM users").all();
    res.json(users);
  });

  // CMS Routes
  app.get("/api/screens", async (req, res) => {
    const screens = db.prepare("SELECT * FROM screens").all();
    res.json(screens);
  });

  app.post("/api/screens", authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'admin') return res.sendStatus(403);
    const { id, title, description, imageUrl } = req.body;
    db.prepare(
      "INSERT OR REPLACE INTO screens (id, title, description, imageUrl, updatedBy) VALUES (?, ?, ?, ?, ?)"
    ).run(id, title, description, imageUrl, req.user.uid);
    res.json({ success: true });
  });

  // API 404 handler
  app.all("/api/*", (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.url}` });
  });

  // Global Error Handler
  app.use((err: any, req: any, res: any, next: any) => {
    console.error("Unhandled Server Error:", err);
    res.status(500).json({ 
      error: "Internal Server Error",
      message: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  });

  // Seed Initial Data if empty
  const spotCount: any = db.prepare("SELECT COUNT(*) as count FROM spots").get();
  if (spotCount.count === 0) {
    const mockSpots = [
      { id: '1', label: 'A-101', status: 'occupied', category: 'standard', floor: 1, section: 'Section A', hourlyRate: 3.50 },
      { id: '2', label: 'A-102', status: 'ev-free', category: 'ev-charging', floor: 1, section: 'Section A', hourlyRate: 4.50, note: 'High-speed 22kW charger.' },
      { id: '3', label: 'A-103', status: 'available', category: 'standard', floor: 1, section: 'Section A', hourlyRate: 3.50 },
      { id: '4', label: 'A-104', status: 'reserved', category: 'standard', floor: 1, section: 'Section A', hourlyRate: 3.50 },
      { id: '5', label: 'A-105', status: 'available', category: 'disabled', floor: 1, section: 'Section A', hourlyRate: 3.00 },
      { id: '6', label: 'A-106', status: 'occupied', category: 'standard', floor: 1, section: 'Section A', hourlyRate: 3.50 },
      { id: '7', label: 'A-107', status: 'maintenance', category: 'standard', floor: 1, section: 'Section A', hourlyRate: 0, note: 'Undergoing sensor calibration.' },
      { id: '8', label: 'A-108', status: 'available', category: 'standard', floor: 1, section: 'Section A', hourlyRate: 3.50 },
      { id: '9', label: 'A-109', status: 'available', category: 'standard', floor: 1, section: 'Section A', hourlyRate: 3.50 },
      { id: '10', label: 'A-110', status: 'occupied', category: 'standard', floor: 1, section: 'Section A', hourlyRate: 3.50 },
      { id: '11', label: 'A-111', status: 'available', category: 'premium', floor: 1, section: 'Section A', hourlyRate: 6.00 },
      { id: '12', label: 'A-112', status: 'available', category: 'standard', floor: 1, section: 'Section A', hourlyRate: 3.50 }
    ];
    const insertSpot = db.prepare(
      "INSERT INTO spots (id, label, status, category, floor, section, hourlyRate, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    );
    for (const spot of mockSpots) {
      insertSpot.run(spot.id, spot.label, spot.status, spot.category, spot.floor, spot.section, spot.hourlyRate, spot.note || null);
    }
  }

  // Seed Default Admin User
  const userCount: any = db.prepare("SELECT COUNT(*) as count FROM users").get();
  if (userCount.count === 0) {
    console.log("Seeding default admin user...");
    const adminEmail = "mohammedi.jazz.24@gmail.com";
    const hashedPassword = await bcrypt.hash("password123", 10);
    db.prepare(
      "INSERT INTO users (uid, email, password, name, role) VALUES (?, ?, ?, ?, ?)"
    ).run("admin_001", adminEmail, hashedPassword, "Admin User", "admin");
    console.log(`Default admin user created: ${adminEmail} / password123`);
  }

  // Vite middleware for development or if dist is missing
  const distPath = path.join(process.cwd(), 'dist');
  const useStatic = process.env.NODE_ENV === "production" && fs.existsSync(distPath);

  if (!useStatic) {
    console.log("Starting Vite in middleware mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware integrated.");
  } else {
    console.log("Starting in production mode (serving static files)...");
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("CRITICAL: Failed to start server:", err);
});
