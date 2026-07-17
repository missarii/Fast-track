# FastTrack - Smart Restaurant Reservation & Digital Dining Platform

![FastTrack](https://img.shields.io/badge/FastTrack-Smart_Dining-22c55e)
![React](https://img.shields.io/badge/React-19.2.7-61dafb)
![Express](https://img.shields.io/badge/Express-4.18.2-000000)
![Prisma](https://img.shields.io/badge/Prisma-5.22.0-2d3748)
![SQLite](https://img.shields.io/badge/SQLite-Database-003b57)

FastTrack is a QR-based restaurant discovery, menu, and table reservation platform that connects customers with restaurants. No app required - just scan a QR code and reserve a table.

## 🌟 Features

### 👤 Customer Portal
- **QR Code Access**: Scan restaurant QR codes to view menus and reserve tables
- **Restaurant Discovery**: Browse and discover nearby restaurants
- **Live Menu Viewing**: View food items, images, prices, and categories
- **Table Reservation**: Real-time table availability and booking system
- **Dashboard**: Manage reservations and profile

### 🍽️ Restaurant Owner Portal
- **Restaurant Management**: Create and manage restaurant profiles
- **Menu Management**: Add, edit, and organize food items with images
- **Live Table Management**: Interactive floor map with drag-and-drop table positioning
- **Reservation Management**: Accept, reject, or complete reservations
- **QR Code Generation**: Automatic QR code generation for each restaurant
- **Real-time Dashboard**: View today's reservations, available tables, and stats

### 🛠️ Admin Portal
- **User Management**: View and manage all users
- **Restaurant Management**: Oversee all registered restaurants
- **Reservation Oversight**: Monitor all platform reservations
- **System Analytics**: View platform statistics and metrics

## 🚀 Tech Stack

### Frontend
- **React 19.2.7** - UI library
- **React Router DOM 7.18.1** - Client-side routing
- **Vite 8.1.1** - Build tool and dev server
- **Inter Font** - Modern typography

### Backend
- **Node.js & Express 4.18.2** - Server framework
- **Prisma 5.22.0** - Database ORM
- **SQLite** - Database
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **cors** - Cross-origin resource sharing

### Design
- **Dark Theme** - Modern dark UI (#0a0a0a background)
- **Green Accents** - (#22c55e) for CTAs and highlights
- **Glassmorphism** - Backdrop blur effects
- **Responsive Design** - Mobile-first approach

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/fasttrack.git
   cd fasttrack
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   ```
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="your-secret-key-change-this-in-production"
   ```

4. **Initialize the database**
   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   ```

5. **Build the frontend**
   ```bash
   cd fast-track && npm run build
   ```

6. **Start the server**
   ```bash
   node server.js
   ```

7. **Access the application**
   
   Open your browser and navigate to: http://localhost:3000

## 🗄️ Database Schema

### Users
- `id` - UUID
- `email` - Unique email address
- `password` - Hashed password
- `name` - Full name
- `phone` - Phone number (optional)
- `role` - CUSTOMER, RESTAURANT, or ADMIN
- `createdAt` - Account creation timestamp

### Restaurants
- `id` - UUID
- `ownerId` - Reference to User
- `name` - Restaurant name
- `slug` - URL-friendly identifier
- `address` - Physical address
- `phone` - Contact number
- `logo` - Logo image URL
- `coverImage` - Cover image URL
- `qrCode` - Generated QR code
- `isActive` - Active status

### Foods
- `id` - UUID
- `restaurantId` - Reference to Restaurant
- `name` - Food item name
- `description` - Item description
- `image` - Food image URL
- `category` - Food category
- `price` - Price in USD
- `available` - Availability status

### Tables
- `id` - UUID
- `restaurantId` - Reference to Restaurant
- `tableNumber` - Table identifier (e.g., T1, T2)
- `capacity` - Number of seats
- `positionX` - X coordinate for floor map
- `positionY` - Y coordinate for floor map
- `status` - AVAILABLE, OCCUPIED, RESERVED, DISABLED

### Reservations
- `id` - UUID
- `restaurantId` - Reference to Restaurant
- `tableId` - Reference to Table
- `customerId` - Reference to User (optional for guest bookings)
- `guestName` - Customer name
- `guestPhone` - Customer phone
- `date` - Reservation date
- `time` - Reservation time
- `guestCount` - Number of guests
- `status` - PENDING, ACCEPTED, REJECTED, COMPLETED, CANCELLED

## 🔌 API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `GET /api/verify` - Verify JWT token

### Restaurants
- `GET /api/restaurants` - Get all active restaurants (public)
- `GET /api/restaurants/:slug` - Get restaurant by slug (public)
- `GET /api/restaurants/:id/menu` - Get restaurant with menu and tables
- `POST /api/restaurants` - Create restaurant (authenticated, restaurant role)

### Foods
- `GET /api/restaurants/:id/foods` - Get foods by restaurant
- `POST /api/foods` - Add food item (authenticated, restaurant role)
- `PUT /api/foods/:id` - Update food item (authenticated, restaurant role)
- `DELETE /api/foods/:id` - Delete food item (authenticated, restaurant role)

### Tables
- `GET /api/restaurants/:id/tables` - Get tables by restaurant
- `POST /api/tables` - Add table (authenticated, restaurant role)
- `PUT /api/tables/:id` - Update table (authenticated, restaurant role)
- `DELETE /api/tables/:id` - Delete table (authenticated, restaurant role)

### Reservations
- `POST /api/reservations` - Create reservation
- `GET /api/restaurants/:id/reservations` - Get restaurant reservations (authenticated, restaurant role)
- `PATCH /api/reservations/:id/status` - Update reservation status (authenticated, restaurant role)
- `GET /api/my-reservations` - Get customer's reservations (authenticated)

### Admin
- `GET /api/admin/users` - Get all users (authenticated, admin role)
- `GET /api/admin/restaurants` - Get all restaurants (authenticated, admin role)
- `GET /api/admin/reservations` - Get all reservations (authenticated, admin role)

## 🎯 Usage

### Customer Flow
1. Visit FastTrack homepage
2. Click "Get Started" or "Scan QR Code"
3. Choose to login or signup as Customer
4. Browse restaurants or scan QR code
5. View restaurant menu and table availability
6. Select table, date, time, and number of guests
7. Reserve table

### Restaurant Owner Flow
1. Sign up as Restaurant
2. Create restaurant profile
3. Add menu items (foods with images, prices, categories)
4. Add tables with capacity and positions
5. Generate and download QR code
6. Manage incoming reservations
7. Update table statuses

### Admin Flow
1. Login with admin credentials
2. View platform statistics
3. Manage users and restaurants
4. Monitor all reservations
5. Disable/delete inappropriate content

## 🔐 Authentication

FastTrack uses JWT (JSON Web Tokens) for authentication:

1. User logs in with email and password
2. Server validates credentials and returns JWT token
3. Token is stored in localStorage
4. Subsequent requests include token in Authorization header
5. Server validates token and processes request

### Role-Based Access Control

- **CUSTOMER**: Can browse restaurants, make reservations, view own reservations
- **RESTAURANT**: Can manage their restaurant, menu, tables, and reservations
- **ADMIN**: Full platform access, can manage all users, restaurants, and reservations

## 🎨 Design System

### Colors
- **Primary Background**: `#0a0a0a` (near black)
- **Secondary Background**: `#171717`
- **Text Primary**: `#ffffff`
- **Text Secondary**: `#a3a3a3`
- **Text Muted**: `#737373`
- **Accent Green**: `#22c55e`
- **Accent Green Hover**: `#4ade80`

### Typography
- **Font Family**: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif
- **Font Weights**: 400 (regular), 500 (medium), 600 (semibold), 700 (bold)
- **Line Heights**: 1.5 (body), 1 (headings)

### Components
- **Cards**: 16px border radius, subtle borders, hover effects
- **Buttons**: Pill-shaped (9999px radius), smooth transitions
- **Inputs**: 12px border radius, green focus states
- **Animations**: Smooth transitions (300ms), floating effects, pulses

## 📱 QR Code System

Each restaurant gets a unique QR code that links to:
```
https://fasttrack.com/r/{restaurant-slug}
```

When scanned:
- Opens restaurant's public page
- Shows menu, images, prices
- Displays live table availability
- Allows instant table reservation (no login required for basic browsing)

## 🔄 Reservation Flow

1. **Customer** selects restaurant and views floor map
2. **Floor map** shows table status:
   - 🟢 Green: Available
   - 🔴 Red: Occupied
   - 🟡 Yellow: Reserved
   - ⚪ Gray: Disabled
3. **Customer** selects available table, date, time, and guest count
4. **Reservation** created with PENDING status
5. **Restaurant** receives notification and can:
   - Accept (status: ACCEPTED)
   - Reject (status: REJECTED)
6. **Customer** is notified of status change
7. After dining, restaurant marks as COMPLETED

## 🛠️ Development

### Project Structure
```
fasttrack/
├── fast-track/                 # Frontend React app
│   ├── public/                 # Pages (index.tsx, login.tsx, signup.tsx)
│   ├── src/                    # Entry point and assets
│   ├── package.json
│   ├── vite.config.ts          # Build config (outputs to parent dist/)
│   └── tsconfig.json
├── prisma/
│   └── schema.prisma           # Database schema
├── dist/                       # Built frontend (served by Express)
├── server.js                   # Main Express server (API + frontend)
├── package.json                # Root dependencies
├── .env                        # Environment variables
└── README.md
```

### Available Scripts

**Root level:**
- `npm run build` - Build frontend for production
- `node server.js` - Start production server
- `npm install` - Install root dependencies

**Frontend (fast-track/):**
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

### Environment Variables

```env
# Database
DATABASE_URL="file:./dev.db"

# Authentication
JWT_SECRET="your-secret-key-change-this-in-production"
```

## 🚢 Deployment

### Build for Production
```bash
cd fast-track && npm run build
node server.js
```

### Deploy to VPS
1. Clone repository
2. Install dependencies: `npm install`
3. Build frontend: `cd fast-track && npm run build`
4. Set up environment variables
5. Initialize database: `npx prisma migrate deploy`
6. Start server: `node server.js` (or use PM2 for process management)

### Using PM2 (Recommended)
```bash
npm install -g pm2
pm2 start server.js --name fasttrack
pm2 save
pm2 startup
```

## 📊 Database Management

### Prisma Commands
```bash
# Create new migration
npx prisma migrate dev --name migration-name

# Apply migrations (production)
npx prisma migrate deploy

# Reset database (development)
npx prisma migrate reset

# Open Prisma Studio (database GUI)
npx prisma studio

# Generate Prisma Client
npx prisma generate
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -m 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

**FastTrack Team**

## 📞 Support

For support, email support@fasttrack.com or join our Discord community.

---

**Built with ❤️ for the restaurant industry**