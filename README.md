# Windoorstech CRM — Real-Time Multi-Device Lead Management System

A production-ready **CRM Lead Management Web Application** designed with **permanent Google Sheets persistence**, multi-device synchronization, role-based access control (Admin & Sales Executives), audit tracking, conversion analytics, Excel/PDF export, and an Administrator-only ChatGPT AI Assistant.

---

## 🏛️ System Architecture

```text
               User Browser (Desktop / Mobile / Tablet)
                                  ↓
                   GitHub Pages (React 18 + Vite + Tailwind)
                                  ↓
                Google Apps Script Web App API (REST / JSON)
                                  ↓  (LockService Concurrency)
                 Google Sheets Permanent Database
    (CRM_Leads, CRM_Users, CRM_Audit_Logs, CRM_Meta, CRM_Followups, CRM_Settings)
```

> [!IMPORTANT]
> **No third-party backend servers or database services are used.**
> - **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide Icons, SheetJS (`xlsx`), `jsPDF` + `AutoTable`. Hosted on **GitHub Pages**.
> - **Backend & Middleware**: **Google Apps Script** Web App.
> - **Database**: **Google Sheets** (6 structured tables with concurrency locks).
> - **AI Engine**: Server-side OpenAI ChatGPT assistant in Apps Script (`ScriptProperties`).

---

## 🚀 Quick Start & Deployment Guide

### Phase 1: Google Spreadsheet Setup

1. Open [Google Sheets](https://sheets.new) and create a new blank spreadsheet.
2. Rename the spreadsheet to **`Windoorstech CRM Database`**.
3. You do not need to create columns or tabs manually — the initialization script will create all 6 tabs and populate initial users automatically!

---

### Phase 2: Google Apps Script Backend Setup

1. In your Google Spreadsheet, click on **Extensions** → **Apps Script**.
2. Create the following files in the Apps Script editor (copy contents from `/apps-script/` directory):
   - `Code.gs` — Main entry point, router (`doGet`, `doPost`), and CORS handling
   - `Utils.gs` — `LockService`, sheet helpers, SHA-256 password hashing, token auth, and `initializeCRM()`
   - `Auth.gs` — Login, session tokens, and logout
   - `Leads.gs` — CRUD operations, atomic ID generators (`SM00001` / `WC00001`), RNR tracking
   - `Employees.gs` — User management, active/disabled status, and password resets
   - `Followups.gs` — Follow-up scheduling and tabular synchronizer
   - `Audit.gs` — Append-only audit logger
   - `Analytics.gs` — KPI aggregations, conversion funnels, employee metrics
   - `AI.gs` — Admin-only ChatGPT CRM Assistant with structured query execution
   - `appsscript.json` — Manifest configuration

#### Step 2.1: Initialize the Database
1. In the Apps Script editor dropdown, select the function **`initializeCRM`**.
2. Click **Run** and grant the required permissions when prompted.
3. Check your Google Sheet: all 6 sheets (`CRM_Leads`, `CRM_Users`, `CRM_Audit_Logs`, `CRM_Meta`, `CRM_Followups`, `CRM_Settings`) will now be created with headers and default credentials!

#### Step 2.2: Configure OpenAI API Key (Admin AI Assistant)
1. In the Apps Script editor, click **Project Settings** (gear icon on the left).
2. Scroll to **Script Properties** → Click **Add script property**.
   - **Property**: `OPENAI_API_KEY`
   - **Value**: `sk-your-openai-api-key`
3. Click **Save script properties**.

#### Step 2.3: Deploy as Web App
1. In the top-right corner, click **Deploy** → **New deployment**.
2. Select type: **Web app**.
   - **Description**: `Windoorstech CRM Production API`
   - **Execute as**: `Me (your-email@gmail.com)`
   - **Who has access**: `Anyone` *(Crucial: enables multi-device access from GitHub Pages)*
3. Click **Deploy**.
4. Copy the **Web app URL** (e.g. `https://script.google.com/macros/s/AKfycb.../exec`).

---

### Phase 3: React Frontend & GitHub Pages Deployment

#### Step 3.1: Local Setup
```bash
cd frontend
npm install
```

#### Step 3.2: Configure API URL
You can configure the Apps Script URL in one of two ways:
1. **In Settings UI**: Open the CRM app in your browser, go to **Settings**, paste the Web App URL, and click **Save URL** & **Test Connection**.
2. **Via `.env` file**:
   Create a `.env` file inside `frontend/`:
   ```env
   VITE_API_URL=https://script.google.com/macros/s/AKfycb.../exec
   ```

#### Step 3.3: Build for GitHub Pages
```bash
npm run build
```
This produces optimized production assets inside `frontend/dist/`.

#### Step 3.4: Deploy to GitHub Pages
You can deploy using GitHub Pages by pushing the `dist` folder to the `gh-pages` branch or using GitHub Actions:
```bash
npx gh-pages -d dist
```

---

## 🔐 Default Credentials & Role-Based Access Control (RBAC)

| Role | Username | Default Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | `Mani1999winOK` | Full company access: View all leads, create, edit, delete, reassign, manage employees, reset passwords, audit logs, company analytics, Excel/PDF export, ChatGPT AI Assistant. |
| **Sales Executive** | `ashwin` | `password123` | Restricted to own assigned leads. Can update client details, change status, add remarks, schedule follow-ups, 1-tap call & WhatsApp. **Cannot** delete leads, reassign employee, see other executives' leads, or access AI Assistant. |
| **Sales Executive** | `veda` | `password123` | Restricted to Veda's assigned leads. |
| **Sales Executive** | `soumya` | `password123` | Restricted to Soumya's assigned leads. |
| **Sales Executive** | `sharad` | `password123` | Restricted to Sharad's assigned leads. |
| **Sales Executive** | `arpitha` | `password123` | Restricted to Arpitha's assigned leads. |
| **Sales Executive** | `exe1` / `exe2` / `exe3` | `password123` | Standard sales executive accounts. |

---

## 📊 Database Schema Blueprint

### 1. `CRM_Leads`
- `Lead ID`: Auto-generated sequentially (`SM00001` for Social Media, `WC00001` for Web/Call)
- `Source`: `Social Media` or `Web/Call`
- `Client Name`: Customer / Prospect name
- `Contact Number`: E.164 phone number
- `Client Details`: Scope / Window / Door specifications
- `Location`: Project site / Location in city
- `Assigned Employee`: Name of the assigned Sales Executive
- `Status`: `Valid Hot`, `Valid UC`, `UC 1`, `UC2`, `Initial Measurement`, `Quote Given`, `Won`, `Lost`, `RNR`
- `RNR Since`: ISO timestamp recorded when status enters `RNR`, automatically cleared when leaving `RNR`
- `Remarks`: Free-form update notes with inline editing
- `Next Follow-up`: Date for next scheduled call / visit
- `Created At` / `Updated At`: ISO timestamps
- `Created By` / `Updated By`: Usernames
- `Estimated Value`: Pipeline opportunity value in INR (₹)
- `Booking Value`: Confirmed closed revenue in INR (₹)
- `Lost Reason`: Cause analysis for closed lost deals

### 2. `CRM_Users`
- `User ID`, `Username`, `Password Hash` (SHA-256 with CRM salt), `Name`, `Role` (`Admin` | `Sales Executive`), `Active`, `Created At`, `Updated At`, `Last Login`.

### 3. `CRM_Audit_Logs`
- Append-only immutable trail tracking `LOGIN`, `LOGOUT`, `CREATE_LEAD`, `UPDATE_LEAD`, `STATUS_CHANGE`, `ASSIGN_LEAD`, `REASSIGN_LEAD`, `DELETE_LEAD`, `CREATE_EMPLOYEE`, `DISABLE_EMPLOYEE`, `PASSWORD_RESET`, `AI_QUERY`.

### 4. `CRM_Meta`
- Global revision version (`CRM_VERSION`) and sequence counters (`COUNTER_SM`, `COUNTER_WC`).

### 5. `CRM_Followups`
- `Follow-up ID`, `Lead ID`, `Employee`, `Follow-up Date`, `Follow-up Time`, `Remarks`, `Completed`, `Created At`.

### 6. `CRM_Settings`
- Company name (`Windoorstech`), WhatsApp template, RNR threshold (48 hours).

---

## ⚡ Concurrency & Real-Time Sync Mechanism

- **Atomic ID Generation & Writes**: All writes to Google Sheets use Google Apps Script `LockService.getScriptLock()` with 10-second wait locks to eliminate race conditions.
- **Revision-Based Polling**: Client browsers periodically poll `CRM_Meta.CRM_VERSION` every 3–4 seconds. Only when the version incremented on the server does the browser download delta/fresh datasets, ensuring near real-time multi-device synchronization without overloading Google Sheets quotas.
- **Live Indicator**: The UI displays `● Live Last synced: 10:32:14 AM` or `⚠ Connection delayed` with automatic fallback and reconnect.

---

## 📱 Mobile CRM & 1-Tap Field Actions

- **Desktop View**: High-density Google Sheets / Excel spreadsheet table with sticky headers, inline status changer, inline remarks editor, and sorting.
- **Mobile View**: Touch-friendly cards with large 1-tap **Call** (`tel:+91...`) and 1-tap **WhatsApp** (`https://wa.me/91...` with customized pre-filled message templates).

---

## 🤖 Admin AI CRM Assistant

- Admin-only conversational interface powered by OpenAI's `gpt-4o-mini` with server-side structured context summarization.
- Translates natural-language business questions into CRM metrics without leaking unneeded data.
- Prompt shortcuts for:
  - RNR escalations older than 48 hours
  - Employee conversion win rates
  - Pipeline vs booking revenue summaries
  - Ingestion channel breakdown (Social Media vs Web/Call)
