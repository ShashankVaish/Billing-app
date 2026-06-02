# ⚙ WholeSale Billing System — Utensils

A full-stack billing & records management app built with **React + Express + MongoDB**.

---

## 📁 Project Structure

```
billing-app/
├── backend/       Express + MongoDB API
│   ├── server.js
│   └── .env
└── frontend/      React (Vite) UI
    └── src/
        ├── App.jsx
        ├── Dashboard.jsx
        ├── BillForm.jsx
        ├── Records.jsx
        ├── BillView.jsx
        ├── Sidebar.jsx
        └── api.js
```

---

## 🚀 Setup & Run

### 1. Install MongoDB
Make sure MongoDB is running locally:
```bash
# Ubuntu/Debian
sudo apt install mongodb
sudo systemctl start mongodb

# OR use MongoDB Atlas (cloud) — update MONGO_URI in backend/.env
```

### 2. Start Backend
```bash
cd billing-app/backend
npm install        # (already done)
node server.js
# Runs on http://localhost:5000
```

### 3. Start Frontend
```bash
cd billing-app/frontend
npm install        # (already done)
npm run dev
# Runs on http://localhost:5173
```

---

## ✨ Features

| Feature | Details |
|---|---|
| 📋 Create Bills | Customer name, phone, address |
| 📦 Add Items | Item name, quantity, unit (pcs/kg/g/box/set/dozen), MRP, actual cost, auto total |
| 💰 Payment Tracking | Paid / Partial / Pending status, paid amount, balance due |
| 🔍 Search Records | Search bills by **customer name** (live search) |
| 📊 Dashboard | Total bills, revenue, collected, outstanding stats |
| 🖨️ Print Invoice | Clean printable invoice layout |
| ✏️ Edit Bills | Edit any saved bill |
| 🗑️ Delete Bills | Delete with confirmation |
| 📄 Pagination | 15 records per page |

---

## 🔧 API Endpoints

| Method | URL | Description |
|---|---|---|
| POST | /api/bills | Create new bill |
| GET | /api/bills?search=name | Get all bills (searchable) |
| GET | /api/bills/:id | Get single bill |
| PUT | /api/bills/:id | Update bill |
| DELETE | /api/bills/:id | Delete bill |
| GET | /api/stats | Dashboard statistics |

---

## 🌐 MongoDB Config

Edit `backend/.env`:
```
MONGO_URI=mongodb://localhost:27017/wholesale_billing
PORT=5000
```

For **MongoDB Atlas** (cloud), replace with your connection string:
```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/wholesale_billing
```
