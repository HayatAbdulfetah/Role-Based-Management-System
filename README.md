# Role-Based Member & Attendance Management System

A full-stack MERN (MongoDB, Express.js, React, Node.js) application built with strict **Role-Based Access Control (RBAC)** for managing organization members, divisions, daily attendance, and scheduled sessions. Designed with a modern responsive UI, interactive analytics, and persisted Light/Dark mode across every route.

---

## Key Features

- **Role-Based Access Control (`Admin`, `Supervisor`, `User`)**: Enforced on both Express API middleware and React routes/UI controls to prevent unauthorized actions and 403 requests.
- **Live Dashboard & Interactive Calendar**:
  - Real-time metric cards for Total Members, Total Divisions, Today's Attendance Rate, and Upcoming Sessions.
  - "Upcoming Event" spotlight banner with interactive **Add to Calendar** state and toast confirmation.
  - Multi-tab Recharts analytics (`Attendance Overview`, `Total Members`, `Total Event`).
  - Interactive monthly mini-calendar with date selection and a daily session timeline supporting custom session scheduling.
- **All Members Directory**:
  - Full CRUD workflows (`AddMemberModal`, `EditMemberModal`, and delete confirmation for `Admin`).
  - Live search across name, division, email, and Member ID, plus division/status filters, sorting (`A–Z`, `Z–A`, `Newest`), and configurable pagination (`5`, `10`, `20` rows per page).
- **Attendance Tracking**:
  - Interactive daily attendance matrix with `Present`, `Absent`, and `Excused` (`Heads Up`) status pills synced via `GET`/`POST`/`PUT /api/attendance`.
  - Quick single-record `MarkAttendanceModal`, date selector, search, filtering, and pagination.
- **Settings & Persisted Light/Dark Mode**:
  - Global Light/Dark theme switcher in the sidebar and Settings page synced via `localStorage` and Tailwind `dark:` classes.
  - Persisted preferences for automatic calendar event sync, public phone visibility, and read-only account profile details.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React (Vite), Tailwind CSS, React Router, Axios, Recharts, Lucide Icons |
| **Backend** | Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, CORS, `dotenv` |
| **Database** | MongoDB Atlas, Mongoose |

---

## Role Permissions

| Capability / Route | `Admin` | `Supervisor` | `User` |
| --- | :---: | :---: | :---: |
| **Dashboard (`/`)** | Full stats & attendance rate | Full stats & attendance rate | Member stats only (no attendance API calls) |
| **View Members (`/members`)** | Yes | Yes | Yes (read-only) |
| **Add / Edit Members** | Yes | Yes | No |
| **Delete Members** | Yes | No | No |
| **Attendance (`/attendance`)** | View, mark & update | View, mark & update | No access (hidden & route-guarded) |
| **Settings (`/settings`)** | Yes | Yes | Yes |

---

## Local Setup Instructions

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd Role-Based-Management-System
```

### 2. Configure the backend (`server/`)

Install backend dependencies:

```bash
cd server
npm install
```

Create a `server/.env` file with your own configuration values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_atlas_or_local_connection_string
JWT_SECRET=your_long_random_jwt_secret
```

Start the backend server:

```bash
npm run dev
```

The API will run at `http://localhost:5000`.

### 3. Configure and run the frontend (`client/`)

Open a new terminal window, install frontend dependencies, and start Vite:

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

### 4. Create an initial user account

Send a `POST` request to `http://localhost:5000/api/auth/signup` with a JSON body containing `fullName`, `email`, `password` (minimum 8 characters), `division`, `year`, and `role` (`"Admin"`, `"Supervisor"`, or `"User"`), then sign in at `/login`.

---

## Preview Screenshots

> Drop your screenshots into a `docs/screenshots/` folder and update the paths below.

| Light Mode — Dashboard | Dark Mode — Dashboard |
| :---: | :---: |
| ![Dashboard Light Mode](docs/screenshots/dashboard-light.png) | ![Dashboard Dark Mode](docs/screenshots/dashboard-dark.png) |

| Members Directory | Attendance Tracking |
| :---: | :---: |
| ![All Members](docs/screenshots/members.png) | ![Attendance Tracking](docs/screenshots/attendance.png) |
