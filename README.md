# Hospital Queue Management System (MERN-style: React + Express, in-memory queue)

## Prerequisites
- Node.js **18+** installed

## Project structure
- `server/` = Node.js + Express backend (MVC, in-memory priority queue)
- `client/` = React (Vite) frontend

## How to run (Windows PowerShell)

### 1) Start backend (Terminal 1)
```powershell
cd .\server
npm install
npm run dev
```
- Backend runs at **`http://localhost:5001`** (default)
- Health check: **`GET http://localhost:5001/api/health`**

### 2) Start frontend (Terminal 2)
```powershell
cd .\client
npm install
npm run dev
```
- Frontend runs at **`http://localhost:5173`**
- Vite proxies API calls from `/api/*` → `http://localhost:5001`

## Login (Realistic role-based portal)
- **Receptionist**: can register patients + assign doctors + view waiting/completed lists
- **Doctors**: can only see patients assigned to them and mark consultations completed

Demo users (auto-seeded when MongoDB is connected):
- receptionist / password
- dr-general / password
- dr-pediatrics / password
- dr-cardiology / password
- dr-orthopedics / password
- dr-emergency / password

## MongoDB (OPTIONAL - System works without it!)

**The system works completely WITHOUT MongoDB** using in-memory storage. All features work:
- ✅ Login (demo users built-in)
- ✅ Register patients
- ✅ Assign doctors
- ✅ View queues
- ✅ Mark consultations completed
- ✅ View waiting/completed lists

**MongoDB is ONLY needed if you want:**
- Persistent storage (data survives server restarts)
- Production deployment with data persistence

### How to add MongoDB (for persistence)

1. **Get MongoDB Atlas connection string:**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free cluster
   - Create a database user (username/password)
   - Whitelist your IP (or `0.0.0.0/0` for demo)
   - Go to **Connect → Drivers** and copy the connection string

   Example format:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   ```

2. **Create `server/.env` file** (same folder as `server/package.json`):
   ```env
   PORT=5001
   JWT_SECRET=change-me-to-something-secure
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   MONGODB_DBNAME=hospital_queue
   ```

3. **Restart the backend:**
   ```powershell
   cd .\server
   npm run dev
   ```
   
   You should see: `MongoDB connected` instead of `MONGODB_URI not set. Running in in-memory mode.`

**Note:** When MongoDB is connected, demo users are auto-seeded on first run. When running in-memory, demo users are always available.

## API endpoints (new, role-based)

### Auth
- **POST** `/api/auth/login`
Body:
```json
{ "username": "receptionist", "password": "password" }
```
Response:
```json
{ "token": "JWT...", "user": { "username": "receptionist", "role": "receptionist" } }
```

### Receptionist
- **GET** `/api/doctors` (Bearer token required)
- **POST** `/api/patients` (Bearer token required)
Body:
```json
{
  "name": "John Doe",
  "age": 45,
  "isEmergency": false,
  "department": "General",
  "doctorUsername": "dr-cardiology",
  "symptoms": "Chest pain"
}
```
- **GET** `/api/receptionist/patients?status=WAITING|COMPLETED`
- **GET** `/api/receptionist/stats`

### Doctor
- **GET** `/api/doctor/me/queue` (Bearer token required)
- **POST** `/api/doctor/me/complete` (Bearer token required)

### Register patient
- **POST** `/api/patients`

Body:
```json
{
  "name": "John Doe",
  "age": 45,
  "isEmergency": false,
  "department": "General",
  "symptoms": "Fever"
}
```

### Current & next
- **GET** `/api/queue/current-next`

### Complete current consultation
- **POST** `/api/queue/complete`

### Queue stats
- **GET** `/api/queue/stats`

### Full queue (dashboard)
- **GET** `/api/queue/all`

## Sample demo flow (normal + emergency, per doctor)
1. Login as receptionist
2. Register Alice (Normal) assigned to dr-cardiology
3. Register Bob (Normal) assigned to dr-cardiology
4. Register Eve (Emergency) assigned to dr-cardiology
5. Login as dr-cardiology → Eve should be **Now Consulting** (emergency priority within that doctor)
6. Click **Mark Consultation Completed** → next becomes Alice, then Bob

## Notes
- Queue logic is **priority-based**: emergency patients served before normal patients.
- Among emergency patients, **arrival order is preserved** (FIFO within emergency).
- Token numbers are **auto-increment** in memory.

