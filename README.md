# 🚌 BusTrack — Real-Time Public Transport Tracking

A full-stack public transport tracking platform inspired by Yandex Transport. Track buses in real time, explore bus routes, find nearby stops, and check estimated arrival times.

## 🚀 Project Overview

BusTrack is a modern web application that allows users to track public transportation on an interactive map.

Users can:
- View all available buses on an interactive map.
- See bus locations and movement in real time.
- Explore bus routes and their stops.
- Search for bus stops and routes.
- Check estimated arrival times.
- See whether a bus has arrived, departed, or is approaching.
- View detailed information about each bus.
- Find nearby bus stops.
- Monitor bus movement and route progress.

## ✨ Features

### 🗺️ Interactive Map
- Live bus markers.
- Bus movement visualization.
- All available bus stops.
- Clickable bus and stop markers.
- Route visualization with polylines.
- Map zoom and navigation.
- Automatic map updates.

### 🚌 Bus Tracking
- Real-time bus coordinates.
- Bus number and route information.
- Current bus speed.
- Bus direction.
- Current and next stop.
- Estimated arrival time (ETA).
- Bus status:
  - `MOVING`
  - `STOPPED`
  - `ARRIVING`
  - `DEPARTED`
  - `OUT_OF_SERVICE`

### 🚏 Bus Stops
- Complete bus stop list.
- Stop names and coordinates.
- Available routes at each stop.
- Upcoming buses.
- Estimated waiting time.
- Arrival and departure information.

### 🔎 Search & Filtering
- Search buses by number.
- Search stops by name.
- Filter buses by route.
- Find nearby stops.
- View buses serving a selected stop.

### 📊 Dashboard
- Total buses.
- Active buses.
- Total bus stops.
- Total routes.
- Currently moving buses.

---

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- React Router DOM
- Axios
- Tailwind CSS
- Leaflet / React Leaflet
- Socket.IO Client
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Socket.IO
- JWT Authentication
- bcrypt
- dotenv
- cors

---

## 📁 Project Structure

```text
bus-track/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Map.jsx
│   │   │   ├── BusMarker.jsx
│   │   │   ├── StopMarker.jsx
│   │   │   ├── BusCard.jsx
│   │   │   ├── StopCard.jsx
│   │   │   └── SearchBar.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── MapPage.jsx
│   │   │   ├── RoutesPage.jsx
│   │   │   ├── StopsPage.jsx
│   │   │   └── BusDetails.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── .env
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   │
│   │   ├── models/
│   │   │   ├── Bus.js
│   │   │   ├── Stop.js
│   │   │   ├── Route.js
│   │   │   └── User.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── busController.js
│   │   │   ├── stopController.js
│   │   │   ├── routeController.js
│   │   │   └── authController.js
│   │   │
│   │   ├── routes/
│   │   │   ├── busRoutes.js
│   │   │   ├── stopRoutes.js
│   │   │   ├── routeRoutes.js
│   │   │   └── authRoutes.js
│   │   │
│   │   ├── sockets/
│   │   │   └── busSocket.js
│   │   │
│   │   ├── middleware/
│   │   │   └── authMiddleware.js
│   │   │
│   │   └── server.js
│   │
│   ├── .env
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation

### 1. Clone repository

```bash
git clone https://github.com/username/bus-track.git

cd bus-track
```

### 2. Frontend setup

```bash
cd frontend

npm install

npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

### 3. Backend setup

Open another terminal:

```bash
cd backend

npm install

npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

---

## 🔐 Environment Variables

### Frontend `.env`

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### Backend `.env`

```env
PORT=5000

MONGO_URI=mongodb://127.0.0.1:27017/bus_track

JWT_SECRET=your_secret_key

CLIENT_URL=http://localhost:5173
```

---

## 🗄️ Database Models

### Bus Model

```javascript
{
  busNumber: String,
  route: ObjectId,
  currentLocation: {
    latitude: Number,
    longitude: Number
  },
  speed: Number,
  status: String,
  currentStop: ObjectId,
  nextStop: ObjectId,
  lastUpdated: Date
}
```

### Stop Model

```javascript
{
  name: String,
  location: {
    latitude: Number,
    longitude: Number
  },
  routes: [ObjectId],
  address: String
}
```

### Route Model

```javascript
{
  routeNumber: String,
  name: String,
  stops: [ObjectId],
  color: String,
  estimatedDuration: Number
}
```

---

## 🔌 API Endpoints

Base URL: `/api`

### Bus API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/buses` | Get all buses |
| GET | `/buses/:id` | Get bus details |
| GET | `/buses/route/:routeId` | Get buses by route |
| POST | `/buses` | Create bus |
| PUT | `/buses/:id` | Update bus |
| DELETE | `/buses/:id` | Delete bus |

### Stop API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/stops` | Get all stops |
| GET | `/stops/:id` | Get stop details |
| GET | `/stops/:id/buses` | Upcoming buses |
| GET | `/stops/search/:name` | Search stops |
| POST | `/stops` | Create stop |

### Route API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/routes` | Get all routes |
| GET | `/routes/:id` | Get route details |
| GET | `/routes/:id/stops` | Get route stops |
| POST | `/routes` | Create route |

---

## ⚡ Real-Time Tracking with Socket.IO

The application uses Socket.IO to update bus positions without refreshing the page.

### Socket Events

| Event | Description |
|---|---|
| `bus:location` | Receive bus coordinates |
| `bus:updated` | Bus information updated |
| `bus:arrived` | Bus arrived at a stop |
| `bus:departed` | Bus departed from a stop |
| `bus:status` | Bus status changed |
| `subscribe:route` | Subscribe to a route |

Example:

```javascript
socket.on("bus:location", (data) => {
  console.log("Bus location:", data);
});
```

**Important:** Real-time tracking requires a real GPS/device integration or a trusted public transport data provider. Socket.IO distributes updates; it does not automatically know where buses are.

---

## 🕒 Estimated Arrival Time (ETA)

The system calculates estimated arrival times using:

- Current bus location.
- Distance to the selected stop.
- Current bus speed.
- Route information.
- Traffic conditions, if available.

ETA is an estimate and can change depending on traffic and other conditions.

---

## 🌍 Map Integration

Recommended map library:

**Leaflet + OpenStreetMap**

Features:
- Display buses.
- Display bus stops.
- Draw bus routes.
- Show current bus positions.
- Interactive markers.
- Popup information.

---

## 🎨 UI/UX Design

The interface should include:

- Modern responsive design.
- Clean navigation.
- Interactive map.
- Bus information sidebar.
- Search and filter functionality.
- Live status indicators.
- Loading animations.
- Error handling.
- Mobile-friendly layout.

---

## 🔒 Security

- JWT authentication.
- Password hashing with bcrypt.
- Protected API routes.
- Environment variables.
- Input validation.
- CORS configuration.
- Error handling.

---

## 🚀 Future Improvements

- Admin dashboard.
- Driver dashboard.
- Passenger notifications.
- Favorite bus routes.
- Bus arrival alerts.
- Traffic-aware ETA.
- Historical bus movement.
- Multiple transport types.
- Mobile application.
- Analytics dashboard.

---

## ⚠️ Data Requirements

For accurate live tracking, the application needs a real source of public transport data.

Possible integrations:

- GTFS Static — routes, stops and schedules.
- GTFS-Realtime — vehicle positions, trip updates and service alerts.
- GPS devices installed in buses.
- Official public transport APIs.

Without a live data provider, the project can use demo data, but it must not present simulated bus movements as real GPS tracking.

---

## 👨‍💻 Developer

**Project:** BusTrack  
**Type:** Full Stack Web Application  
**Frontend:** React + Vite  
**Backend:** Express.js + Node.js  
**Database:** MongoDB  

---

⭐ If you like this project, give it a star!

**BusTrack — Know where your bus is. Know when it arrives.** 🚌
