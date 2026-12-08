# SwiftParcel — Courier Booking & Tracking System

**Tagline:** Delivering trust, every mile.

ITUE301 Advanced Web Development Frameworks External Practical Examination (Set A) — CSPIT, CHARUSAT.

- **Student Roll No:** 24dcs071
- **Batch:** C
- **GitHub Repository:** https://github.com/pdhruv-1274/itue301-exam-24dcs071-C

---

## Features
- Customer registration and JWT-based authentication (1-hour expiry).
- Operational hub listing with `node-cache` (60s TTL) and `X-Cache: HIT/MISS` headers.
- Parcel booking with server-side charge calculation (`Math.round((50 + 20 * weightKg) * (express ? 1.5 : 1))`) and unique `SP` tracking IDs.
- Customer shipment management (`My Parcels`) with client-side status filtering and atomic cancellation for `booked` parcels.
- Lazy-loaded `AgentPanel` restricted to `agent` role for forward-only parcel status transitions and hub operational toggles.
- Asynchronous `EventEmitter` notification listener (`parcel-booked`) with non-blocking 2-second simulated SMS delay.

## Technology Stack
- **Frontend:** React.js, Vite, React Router DOM, React Context API, Fetch API, Custom CSS, Lucide React
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, jsonwebtoken, bcrypt, node-cache, EventEmitter, dotenv, cors

## Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local `mongodb://127.0.0.1:27017` or MongoDB Atlas)
- Git

## Installation & Setup

### 1. Environment Configuration
Create `backend/.env` from `backend/.env.example`:
```env
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=your_secure_secret_here
PORT=5000
```

Create `frontend/.env` from `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 2. Backend Installation & Seeding
```bash
cd backend
npm install
npm run seed
npm start
```

### 3. Frontend Installation & Run
```bash
cd frontend
npm install
npm run dev
```

Production build & preview:
```bash
cd frontend
npm run build
npm run preview
```

### 4. Creating an Agent Account
1. Register a normal customer account via the UI or `POST /api/v1/auth/register`.
2. Open MongoDB Compass or `mongosh` and locate the document in the `Customer` collection.
3. Update `role` from `"customer"` to `"agent"`.
4. Log in again to receive a JWT with `role: "agent"`.

---

## REST API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/hubs` | Public |
| PATCH | `/api/v1/hubs/:id` | Agent |
| POST | `/api/v1/parcels` | Customer |
| GET | `/api/v1/parcels/my` | Customer |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner only |
| PATCH | `/api/v1/parcels/:id/status` | Agent |

### Richardson Maturity Model
The API reaches Richardson Maturity Model Level 2 because it uses resource-oriented URLs, appropriate HTTP methods and HTTP status codes.
It does not implement HATEOAS, so it does not reach Level 3.

---

## Performance Measurements

### Lazy Loading Bundle Size (Measured via `npm run build`)

| Build configuration | Main JS bundle size |
|---|---|
| Before lazy loading | 211.49 kB (gzip: 64.72 kB) |
| After lazy loading | 203.48 kB (gzip: 63.61 kB) + `AgentPanel` chunk: 9.43 kB (gzip: 3.01 kB) |

### Cache MISS / HIT Timing (Measured via `GET /api/v1/hubs`)

| Request | MISS response time (ms) | HIT response time (ms) |
|---|---|---|
| 1 | 259 ms | 20 ms |
| 2 | 110 ms | 44 ms |
| 3 | 39 ms | 14 ms |
| **Average** | **136.0 ms** | **26.0 ms** |

Cached `HIT` responses are over 5× faster on average (`26.0 ms` vs `136.0 ms`) because `node-cache` serves hub data directly from memory without a MongoDB Atlas network round-trip.

### Scaling Analysis
When SwiftParcel runs three backend instances behind a load balancer, each `node-cache` instance maintains its own cache, causing inconsistent data and invalidation across servers.
Replace `node-cache` with shared Redis caching.
In-process `EventEmitter` events are local to one instance and may be lost if that instance crashes.
Replace `EventEmitter`-based background processing with a durable message broker such as RabbitMQ and independent notification workers.
Externalizing shared state and background jobs supports stateless backend instances.
