# Lost & Found Management System 🎓

A complete, modern, responsive full-stack web application built for a college/university environment. It allows students, faculty, and campus security personnel to report lost items, report found items, upload photo evidence, search with multi-criteria filters, and utilize an intelligent fuzzy matching algorithm to reunite lost belongings.

---

## 🌟 Key Features

- **Authentication & Authorization**: Secure email/phone registration, password hashing (`bcryptjs`), and JWT-based session protection.
- **Reporting System**: Dedicated forms for lost and found items with live photo preview and file validation.
- **Search & Intelligent Matching**: Text search across titles, descriptions, categories, and locations + AI-like fuzzy matching engine scoring lost-to-found probabilities.
- **User Control Dashboard**: Comprehensive statistics, status management (Active / Resolved), edit options, and delete confirmation dialogs.
- **Campus Security Hub**: Office details, emergency hotline, and verified handover guidelines.
- **Resilient Dual Database Support**: Primary **MySQL** connection pool with auto-fallback to local persistent store so the application runs seamlessly out-of-the-box in any local environment.

---

## 🚀 Tech Stack

### Frontend
- **React.js** (Vite build engine)
- **HTML5 & CSS3** (Vanilla Glassmorphism Design System)
- **React Router v6**
- **Lucide Icons**
- **Axios** (API HTTP Client)

### Backend
- **Node.js** & **Express.js**
- **RESTful API Architecture**
- **Multer** (File/Image Upload Management)
- **JSON Web Token (JWT)** & **Bcryptjs**

### Database
- **MySQL** (`database/schema.sql`)
- Dual-mode automatic persistent fallback store (`data_store.json`)

---

## 📁 Project Directory Structure

```
lost-found-system/
├── backend/
│   ├── config/
│   │   └── db.js            # MySQL Connection Pool & Fallback Engine
│   ├── controllers/
│   │   ├── authController.js# Registration, Login, Profile controllers
│   │   └── itemController.js# Items CRUD, Search, & Matching controllers
│   ├── middleware/
│   │   ├── auth.js          # JWT Verification Middleware
│   │   └── upload.js        # Multer Image Upload Handler
│   ├── routes/
│   │   ├── authRoutes.js    # /api/auth endpoints
│   │   └── itemRoutes.js    # /api/items endpoints
│   ├── uploads/             # Item photo uploads storage
│   ├── server.js            # Express application entry point
│   ├── .env                 # Environment variables
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Footer, ItemCard, Modals, Toast
│   │   ├── context/         # AuthContext state management
│   │   ├── pages/           # Home, LostItems, FoundItems, ReportItem, ItemDetails, MyReports, Profile, ContactAbout, NotFound
│   │   ├── services/        # Axios API Client
│   │   ├── App.jsx          # Routes definition
│   │   ├── index.css        # CSS Design System
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── database/
│   └── schema.sql           # MySQL DDL & Seed Data
├── package.json             # Root unified workspace scripts
└── README.md
```

---

## 🛠️ How to Run Locally

### Step 1: Install Dependencies
Open terminal in the project root directory and run:
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Database Setup (Optional MySQL)
1. Import `database/schema.sql` into your MySQL server:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
2. Configure database credentials in `backend/.env`:
   ```env
   PORT=5000
   JWT_SECRET=lost_found_super_secret_jwt_key_2026
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=lost_found_db
   ```
*(Note: If MySQL is not running locally, the server automatically initializes an embedded fallback database with initial seed items so the app runs without breaking!)*

### Step 3: Launch Application Servers

**Launch Backend Server (Port 5000):**
```bash
cd backend
npm run dev
# or: npm start
```

**Launch Frontend Client (Port 3000):**
```bash
cd frontend
npm run dev
```

Open your browser and navigate to: **`http://localhost:3000`**

---

## 📱 How to Open / Access on Another Device (Mobile Phone & Tablet)

You can easily open and interact with this project from your mobile phone, tablet, or another computer on your local network or over the internet.

### Option 1: Interactive In-App QR Code (Recommended)
1. Run both frontend and backend servers.
2. In the top navigation bar or footer of the application, click **"📱 Open on Mobile"**.
3. Scan the generated QR code using your smartphone's camera, or tap **Copy Link** to share the local network URL (`http://<YOUR-LOCAL-IP>:3000`).

### Option 2: Local Network Access (Same Wi-Fi)
1. Ensure your smartphone or second device is connected to the **same Wi-Fi network** as your main computer.
2. Find your computer's local IPv4 address:
   - **Windows**: Open Command Prompt (`cmd`) and type `ipconfig` (Look for `IPv4 Address`, e.g. `192.168.1.15`).
   - **Mac/Linux**: Open terminal and type `ifconfig` or `ip a`.
3. Open Safari or Chrome on your mobile phone and enter:
   ```
   http://<YOUR-LOCAL-IP>:3000
   ```
   *(Example: `http://192.168.1.15:3000`)*

### Option 3: Remote Access over Internet (Localtunnel / Ngrok)
To test on mobile devices connected to cellular data (4G/5G) or outside your local Wi-Fi:
```bash
# Instant free tunnel using Localtunnel (No signup required)
npx localtunnel --port 3000
```
Open the generated `https://xxxx.loca.lt` URL directly on any device anywhere in the world!

---

## 📡 REST API Endpoint Documentation

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/network-info` | Get server's local IPv4 & network connect URLs | ❌ |
| `POST` | `/api/auth/register` | Register new user account | ❌ |
| `POST` | `/api/auth/login` | Login user & get JWT token | ❌ |
| `GET` | `/api/auth/me` | Get current logged-in profile | ✅ |
| `GET` | `/api/items` | Get all items (Search & Filter) | ❌ |
| `GET` | `/api/items/lost` | Get lost items list | ❌ |
| `GET` | `/api/items/found` | Get found items list | ❌ |
| `GET` | `/api/items/:id` | Get item details by ID | ❌ |
| `GET` | `/api/items/:id/matches` | Get AI fuzzy match results | ❌ |
| `POST` | `/api/items` | Create lost/found report (With Image) | ✅ |
| `PUT` | `/api/items/:id` | Edit item report | ✅ |
| `DELETE` | `/api/items/:id` | Delete item report | ✅ |
| `PATCH` | `/api/items/:id/status`| Toggle active/resolved status | ✅ |
| `GET` | `/api/user/my-reports` | Get current user's dashboard items | ✅ |

---

## 🏆 Project Completion & Quality Standards
- Built to real-world production standards suitable for a Computer Engineering Degree demonstration.
- Responsive across Mobile, Tablet, and Desktop displays.

