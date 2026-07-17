import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';
const prisma = new PrismaClient();

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'dist')));

// Helper: Verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Helper: Check admin role
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Helper: Check restaurant owner role
const requireRestaurant = (req, res, next) => {
  if (req.user.role !== 'RESTAURANT') {
    return res.status(403).json({ message: 'Restaurant access required' });
  }
  next();
};

// ===== AUTH ROUTES =====

// Register
app.post('/api/register', async (req, res) => {
  try {
    const { email, password, name, phone, role } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
        role: role || 'CUSTOMER'
      }
    });

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Verify token
app.get('/api/verify', authenticateToken, (req, res) => {
  res.json({ valid: true, user: req.user });
});

// ===== RESTAURANT ROUTES =====

// Create restaurant (for restaurant owners)
app.post('/api/restaurants', authenticateToken, requireRestaurant, async (req, res) => {
  try {
    const { name, address, phone, logo, coverImage } = req.body;
    
    const slug = name.toLowerCase().replace(/\s+/g, '-');

    const restaurant = await prisma.restaurant.create({
      data: {
        ownerId: req.user.userId,
        name,
        slug,
        address,
        phone,
        logo,
        coverImage
      }
    });

    res.status(201).json(restaurant);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all restaurants (public)
app.get('/api/restaurants', async (req, res) => {
  try {
    const restaurants = await prisma.restaurant.findMany({
      where: { isActive: true },
      include: {
        owner: {
          select: { name: true, email: true }
        }
      }
    });
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get restaurant by slug (public)
app.get('/api/restaurants/:slug', async (req, res) => {
  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { slug: req.params.slug },
      include: {
        owner: {
          select: { name: true, email: true, phone: true }
        }
      }
    });

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get restaurant by ID with menu and tables
app.get('/api/restaurants/:id/menu', async (req, res) => {
  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: req.params.id },
      include: {
        foods: {
          where: { available: true }
        },
        tables: true
      }
    });

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== FOOD ROUTES =====

// Add food item
app.post('/api/foods', authenticateToken, requireRestaurant, async (req, res) => {
  try {
    const { restaurantId, name, description, image, category, price, available } = req.body;

    const food = await prisma.food.create({
      data: {
        restaurantId,
        name,
        description,
        image,
        category,
        price,
        available: available ?? true
      }
    });

    res.status(201).json(food);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update food
app.put('/api/foods/:id', authenticateToken, requireRestaurant, async (req, res) => {
  try {
    const { name, description, image, category, price, available } = req.body;

    const food = await prisma.food.update({
      where: { id: req.params.id },
      data: { name, description, image, category, price, available }
    });

    res.json(food);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete food
app.delete('/api/foods/:id', authenticateToken, requireRestaurant, async (req, res) => {
  try {
    await prisma.food.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Food deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get foods by restaurant
app.get('/api/restaurants/:restaurantId/foods', async (req, res) => {
  try {
    const foods = await prisma.food.findMany({
      where: { restaurantId: req.params.restaurantId }
    });

    res.json(foods);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== TABLE ROUTES =====

// Add table
app.post('/api/tables', authenticateToken, requireRestaurant, async (req, res) => {
  try {
    const { restaurantId, tableNumber, capacity, positionX, positionY, status } = req.body;

    const table = await prisma.table.create({
      data: {
        restaurantId,
        tableNumber,
        capacity,
        positionX,
        positionY,
        status: status || 'AVAILABLE'
      }
    });

    res.status(201).json(table);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update table
app.put('/api/tables/:id', authenticateToken, requireRestaurant, async (req, res) => {
  try {
    const { tableNumber, capacity, positionX, positionY, status } = req.body;

    const table = await prisma.table.update({
      where: { id: req.params.id },
      data: { tableNumber, capacity, positionX, positionY, status }
    });

    res.json(table);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete table
app.delete('/api/tables/:id', authenticateToken, requireRestaurant, async (req, res) => {
  try {
    await prisma.table.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Table deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get tables by restaurant
app.get('/api/restaurants/:restaurantId/tables', async (req, res) => {
  try {
    const tables = await prisma.table.findMany({
      where: { restaurantId: req.params.restaurantId }
    });

    res.json(tables);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== RESERVATION ROUTES =====

// Create reservation
app.post('/api/reservations', async (req, res) => {
  try {
    const { restaurantId, tableId, guestName, guestPhone, date, time, guestCount } = req.body;

    const customerId = req.user?.userId || null;

    const reservation = await prisma.reservation.create({
      data: {
        restaurantId,
        tableId,
        customerId,
        guestName,
        guestPhone,
        date,
        time,
        guestCount,
        status: 'PENDING'
      }
    });

    res.status(201).json(reservation);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get reservations by restaurant
app.get('/api/restaurants/:restaurantId/reservations', authenticateToken, requireRestaurant, async (req, res) => {
  try {
    const reservations = await prisma.reservation.findMany({
      where: { restaurantId: req.params.restaurantId },
      include: {
        table: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update reservation status
app.patch('/api/reservations/:id/status', authenticateToken, requireRestaurant, async (req, res) => {
  try {
    const { status } = req.body;

    const reservation = await prisma.reservation.update({
      where: { id: req.params.id },
      data: { status }
    });

    res.json(reservation);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get customer reservations
app.get('/api/my-reservations', authenticateToken, async (req, res) => {
  try {
    const reservations = await prisma.reservation.findMany({
      where: { customerId: req.user.userId },
      include: {
        restaurant: true,
        table: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ===== ADMIN ROUTES =====

// Get all users (admin only)
app.get('/api/admin/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        createdAt: true
      }
    });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all restaurants (admin only)
app.get('/api/admin/restaurants', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const restaurants = await prisma.restaurant.findMany({
      include: {
        owner: {
          select: { name: true, email: true }
        }
      }
    });

    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all reservations (admin only)
app.get('/api/admin/reservations', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const reservations = await prisma.reservation.findMany({
      include: {
        restaurant: true,
        table: true,
        user: {
          select: { name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Handle React Router - serve index.html for all non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Frontend served from /dist`);
  console.log(`API endpoints available at /api/*`);
});