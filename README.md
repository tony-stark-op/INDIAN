# 📊 Trading Journal — Indian Index Tracker

A personal trading journal for tracking **NIFTY50, BANKNIFTY & SENSEX** performance with P&L, equity curves, calendar heatmaps, and risk metrics.

**Tech Stack:** FastAPI (Python) + Next.js (React) + SQLite

---

## 🚀 Setup Guide (Fresh Machine)

### Prerequisites — Install These First

#### 1. Install Node.js (v20+)

**macOS:**
```bash
# Install Homebrew first (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js
brew install node
```

**Windows:**
- Download and install from [https://nodejs.org](https://nodejs.org) (choose the **LTS** version)
- This installs both `node` and `npm`

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

Verify installation:
```bash
node -v   # Should show v20.x.x or higher
npm -v    # Should show 10.x.x or higher
```

---

#### 2. Install Python (v3.10+)

**macOS:**
```bash
brew install python3
```

**Windows:**
- Download and install from [https://python.org](https://python.org)
- ⚠️ **Check "Add Python to PATH"** during installation

**Linux (Ubuntu/Debian):**
```bash
sudo apt install python3 python3-pip python3-venv
```

Verify installation:
```bash
python3 --version   # Should show 3.10+
pip3 --version
```

---

#### 3. Install Git (if not already installed)

**macOS:**
```bash
brew install git
```

**Windows:**
- Download from [https://git-scm.com](https://git-scm.com)

**Linux:**
```bash
sudo apt install git
```

---

### 📦 Project Setup

#### Step 1: Clone the repository
```bash
git clone https://github.com/tony-stark-op/INDIAN.git
cd INDIAN
```

---

#### Step 2: Setup Backend (FastAPI)

```bash
# Navigate to backend
cd backend

# Create a virtual environment
python3 -m venv venv

# Activate the virtual environment
# macOS / Linux:
source venv/bin/activate
# Windows (Command Prompt):
venv\Scripts\activate
# Windows (PowerShell):
venv\Scripts\Activate.ps1

# Install Python dependencies
pip install -r requirements.txt

# Start the backend server
uvicorn main:app --reload
```

✅ Backend will be running at **http://localhost:8000**  
✅ Database (`journal.db`) is auto-created on first run — no setup needed!

> Keep this terminal open and running.

---

#### Step 3: Setup Frontend (Next.js)

Open a **new terminal** and run:

```bash
# Navigate to frontend (from project root)
cd INDIAN/frontend

# Install all Node.js dependencies (this installs Next.js + everything else)
npm install

# Start the development server
npm run dev
```

✅ Frontend will be running at **http://localhost:3000**

> Keep this terminal open too.

---

#### Step 4: Open the app

Open your browser and go to: **http://localhost:3000**

That's it! 🎉

---

## 📁 Project Structure

```
INDIAN/
├── backend/                  # FastAPI Python backend
│   ├── main.py              # App entry point
│   ├── database.py          # SQLite config
│   ├── models.py            # Database models
│   ├── schemas.py           # Pydantic schemas
│   ├── requirements.txt     # Python dependencies
│   ├── routers/             # API endpoints
│   │   ├── trades.py        # Trade CRUD
│   │   ├── summary.py       # Daily/Monthly summaries
│   │   ├── equity.py        # Equity tracking
│   │   └── settings.py      # App settings
│   └── services/
│       └── calculations.py  # Business logic
│
└── frontend/                 # Next.js React frontend
    ├── src/
    │   ├── app/             # Pages
    │   │   ├── page.tsx     # Dashboard
    │   │   ├── trades/      # Trade management
    │   │   ├── calendar/    # P&L Calendar heatmap
    │   │   ├── daily-summary/
    │   │   ├── monthly-summary/
    │   │   ├── equity/      # Equity tracker
    │   │   └── settings/
    │   ├── components/      # Reusable UI components
    │   ├── lib/             # API client & utilities
    │   └── types/           # TypeScript types
    └── package.json
```

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Dashboard** | Overview with Total P&L, Win Rate, Risk-Reward, Net Equity |
| **Trades** | Add, edit, delete trades with filtering by index |
| **P&L Calendar** | Month-view heatmap showing daily profit/loss |
| **Daily Summary** | Day-by-day returns and cumulative ROI |
| **Monthly Summary** | Monthly performance with ROI trend chart |
| **Equity Tracker** | Equity curve, drawdown chart, top-ups & withdrawals |
| **Settings** | Configure initial capital |

---

## ⚠️ Troubleshooting

| Issue | Fix |
|-------|-----|
| `npm: command not found` | Node.js is not installed. Follow Step 1 above |
| `python3: command not found` | Python is not installed. Follow Step 2 above |
| `Module not found` error on frontend | Run `npm install` in the `frontend/` folder |
| `ModuleNotFoundError` on backend | Make sure venv is activated and run `pip install -r requirements.txt` |
| Frontend shows errors fetching data | Make sure the backend is running on port 8000 |
| Port 3000 already in use | Kill the process using it: `lsof -ti:3000 \| xargs kill` |
| Port 8000 already in use | Kill: `lsof -ti:8000 \| xargs kill` |

---

## 🛑 Stopping the Servers

Press `Ctrl + C` in each terminal to stop the backend and frontend servers.
