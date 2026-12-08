# SwiftParcel — Courier Booking & Tracking System (SET A)

**Course:** ITUE301 · Open-Book Practical Examination · CSPIT, CHARUSAT  
**Repository:** `itue301-exam-24CS077-A2`

---

## Project Structure

```text
itue301-exam-24CS077-A2/
├── backend/
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── utils/cache.js
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/api.js
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyParcelsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── vite.config.js
├── .env.example
└── README.md
```

---

## Setup & Run Instructions

### 1. Environment Files
Copy the environment templates before running:
- Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` and `JWT_SECRET`.
- Copy `frontend/.env.example` to `frontend/.env` and verify `VITE_API_URL=http://localhost:5000`.

### 2. Backend Setup
```bash
cd backend
npm install
npm run seed
npm start
```
The seed script inserts 4 hubs (including 1 non-operational hub) plus demo accounts:
- Customer: `customer@swiftparcel.in` / `Customer@123`
- Agent: `agent@swiftparcel.in` / `Agent@123`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in the browser.

### 4. Production Build (Lazy-Loading Bundle Check)
```bash
cd frontend
npm run build
```

---

## Richardson Maturity Model Level (Task 3)

This API reaches **Level 2** of the Richardson Maturity Model.  
It models distinct domain resources (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) together with standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`) to communicate operation outcomes. It does not implement Level 3 HATEOAS hypermedia controls (`_links`) in responses.

---

## Lazy Loading Bundle Size Evidence (Task 2)

> Replace the placeholder values below with your measured `npm run build` output before and after `React.lazy` on `AgentPanel`.

| Build Variant | Main JS Bundle (`index-*.js`) | Separate `AgentPanel` Chunk |
| --- | --- | --- |
| Before `React.lazy` (eager import) | `<fill KB / gzip KB>` | None |
| After `React.lazy` + `Suspense` | `<fill KB / gzip KB>` | `AgentPanel-*.js (<fill KB>)` |

---

## Hub Caching Response-Time Evidence (Task 5)

> Record 3 `X-Cache: MISS` and 3 `X-Cache: HIT` response times for `GET /api/v1/hubs` in Postman and compute each average.

| Trial | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Request 1 | `<fill ms>` | `<fill ms>` |
| Request 2 | `<fill ms>` | `<fill ms>` |
| Request 3 | `<fill ms>` | `<fill ms>` |
| **Average** | **`<fill ms>`** | **`<fill ms>`** |

**Interpretation:** Cache HIT responses are significantly faster than MISS responses because `GET /api/v1/hubs` returns the hub list directly from in-memory `node-cache` instead of executing a network round-trip and query against MongoDB.

---

## Scaling Analysis (Task 5)

Running 3 Express instances behind a load balancer breaks both `node-cache` and the in-process `EventEmitter` because each instance maintains isolated process memory. With `node-cache`, a `PATCH /api/v1/hubs/:id` request hits only one instance and invalidates its local cache, leaving the other two instances serving stale hub data until their 60-second TTL expires; similarly, an in-process `EventEmitter` only notifies listeners inside the instance that handled `POST /api/v1/parcels` and drops queued events if that process restarts. To preserve **stateless service design**—where any instance can serve any request identically without local memory state—replace `node-cache` with a centralized external cache such as **Redis**, and replace the in-process `EventEmitter` with a durable distributed message broker or queue such as **RabbitMQ, Kafka, or Redis Pub/Sub / BullMQ**.
