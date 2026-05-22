# GSTVerify Pro — GSTIN & HSN Bulk Validation Tool

A production-ready web application for bulk validating Indian GST Identification Numbers (GSTIN) and HSN/SAC codes. Live API verification, instant client-side format checks, CSV/Excel export — **no login required**.

![Stack](https://img.shields.io/badge/Stack-React%20%2B%20Node.js-blue)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

- **GSTIN Validation** — Format + checksum verification, live API lookup (taxpayer status, legal name, trade name, address)
- **HSN/SAC Validation** — Format check, live FastGST API with 200+ offline fallback codes
- **Bulk Upload** — Drag-and-drop CSV/TXT upload with auto-column detection
- **Real-Time Feedback** — Instant format validation as you type, streaming results row-by-row
- **Export** — Download CSV (Excel-compatible UTF-8 BOM) or XLSX with styled sheets
- **Dark Mode** — Professional navy + emerald palette with glass morphism UI
- **Mobile Responsive** — Works on 375px+ screens

---

## 🚀 Quick Start (5 Steps)

### Prerequisites
- [Node.js](https://nodejs.org/) v18+ and npm

### Step 1 — Clone & Install Frontend Dependencies
```bash
cd gst
npm install
```

### Step 2 — Install Backend Dependencies
```bash
cd server
npm install
cd ..
```

### Step 3 — Configure Environment Variables
```bash
# Copy the example env file
cp .env.example .env
```
Edit `.env` and add your API keys:
```env
PORT=5000
GSTIN_API_KEY=your_key_here
GSTIN_API_EMAIL=your_email_here
FASTGST_API_KEY=your_fastgst_key_here
NODE_ENV=development
```

### Step 4 — Start the Backend Server
```bash
cd server
node index.js
# → API running on http://localhost:5000
```

### Step 5 — Start the Frontend Dev Server
Open a **new terminal**:
```bash
npm run dev
# → App running on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔑 API Key Registration

| Service | Purpose | Register |
|---------|---------|----------|
| **GSTINCheck** | GSTIN live validation | [gstincheck.co.in](https://gstincheck.co.in/) |
| **MasterGST** | GSTIN fallback API | [mastergst.com](https://mastergst.com/) |
| **FastGST** | HSN code lookup | [fastgst.com](https://fastgst.com/) |

> **Note:** The app works without API keys — client-side format/checksum validation and offline HSN lookup will still function. Live API calls require valid keys.

---

## 📁 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Backend server port (default: 5000) | No |
| `GSTIN_API_KEY` | API key for gstincheck.co.in | For live GSTIN |
| `GSTIN_API_EMAIL` | Email for MasterGST fallback | For GSTIN fallback |
| `FASTGST_API_KEY` | API key for FastGST HSN lookup | For live HSN |
| `NODE_ENV` | `development` or `production` | No |

---

## 📂 Project Structure

```
gst/
├── src/                          # React frontend
│   ├── App.jsx                   # Main app shell
│   ├── main.jsx                  # Entry point
│   ├── index.css                 # Tailwind + custom styles
│   ├── components/
│   │   ├── Navbar.jsx            # Sticky navigation
│   │   ├── HeroSection.jsx       # Landing hero
│   │   ├── ManualEntryPanel.jsx   # Textarea + live validation
│   │   ├── UploadPanel.jsx       # Drag-and-drop CSV upload
│   │   ├── ResultsTable.jsx      # Sortable results table
│   │   ├── SummaryCards.jsx      # Animated stat cards
│   │   ├── ExportButtons.jsx    # CSV/Excel/Copy buttons
│   │   ├── StatusBadge.jsx      # Coloured status pills
│   │   └── LoadingBar.jsx       # Progress bar
│   └── utils/
│       ├── gstinValidator.js    # Client-side GSTIN checks
│       ├── hsnValidator.js      # Client-side HSN checks
│       ├── csvParser.js         # PapaParse CSV/TXT parser
│       └── exportUtils.js       # CSV + Excel export
├── server/                       # Node.js backend
│   ├── index.js                  # Express entry point
│   ├── config.js                 # Environment config
│   ├── routes/
│   │   ├── gstin.js              # POST /api/validate-gstin
│   │   └── hsn.js                # POST /api/validate-hsn + /api/validate-bulk
│   ├── controllers/
│   │   ├── gstinController.js
│   │   └── hsnController.js
│   ├── services/
│   │   ├── gstinService.js       # Live API + checksum
│   │   ├── hsnService.js         # FastGST + offline fallback
│   │   └── rateLimiter.js        # 300ms async queue
│   ├── data/
│   │   └── hsn_master.json       # 200+ offline HSN codes
│   └── middleware/
│       └── errorHandler.js
├── .env.example
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── sample_input.csv
└── README.md
```

---

## 🌐 API Endpoints

### `POST /api/validate-gstin`
```json
{ "gstins": ["27AAPFU0939F1ZV", "29ABCDE1234F1Z5"] }
```

### `POST /api/validate-hsn`
```json
{ "hsncodes": ["1001", "8471", "9983"] }
```

### `POST /api/validate-bulk`
```json
{ "gstins": ["27AAPFU0939F1ZV"], "hsncodes": ["1001"] }
```

---

## 🚢 Deployment

### Vercel (Frontend)
1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Framework: **Vite**
4. Build command: `npm run build`
5. Output directory: `dist`

### Railway (Backend)
1. Create a new Railway project
2. Connect your GitHub repo
3. Set root directory to `server`
4. Add environment variables in Railway dashboard
5. Start command: `node index.js`

Update `vite.config.js` proxy target to your Railway URL for production, or use environment-based API URL configuration.

---

## 📄 License

MIT — free for personal and commercial use.
