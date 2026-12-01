# RideLedger

### A simple and organized way to manage personal and shared expenses.

RideLedger is a web-based expense tracking application built to make managing expenses, shared payments, repayments, and outstanding balances easier. It provides a centralized place to record transactions, track money received and owed, and review expenses through a clean dashboard.

The project started as a simple Google Sheets and Google Apps Script solution and gradually evolved into a full-fledged web application built using React and Firebase.

🔗 **Live Demo:** https://ride-ledger-v1.vercel.app/

---

## Overview

Managing personal expenses and shared payments manually can become confusing over time. Keeping track of who paid, who owes, how much has been repaid, and what remains pending often requires maintaining multiple records.

RideLedger simplifies this process by bringing expense tracking and repayment management together in one application.

It supports personal and shared expenses, repayment tracking, expense history, calendar-based views, and a dashboard that provides a quick overview of financial activity.

---

## Features

- **Dashboard Overview** — View Total, Collected, Pending, and I Owe summaries.
- **Expense Management** — Add, edit, delete, and organize expenses.
- **Personal & Shared Expenses** — Track individual expenses and expenses involving others.
- **Repayment Tracking** — Record repayments and monitor outstanding balances.
- **Calendar View** — Explore expenses based on dates.
- **History** — Review previously recorded transactions.
- **Google Authentication** — Sign in using Google.
- **Cloud Storage** — Store user expenses in Firebase Firestore.
- **Local Caching** — Maintain a user-specific local cache for a smoother experience.
- **Dark & Light Themes** — Switch between themes based on preference.
- **Responsive Design** — Optimized for desktop, tablet, and mobile screens.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React | Component-based UI development |
| JavaScript | Application logic and interactivity |
| Vite | Development server and build tool |
| CSS | Styling, responsive layouts, and themes |
| Firebase Authentication | Google sign-in |
| Cloud Firestore | Database for storing expenses |
| Git & GitHub | Version control and source code management |
| Vercel | Hosting and deployment |

---

## Application Architecture

RideLedger follows a frontend-based architecture with Firebase handling authentication and cloud data storage.

```mermaid
flowchart TD
    A[User] --> B[React Application]
    B --> C[Dashboard & UI Components]
    C --> D[Expense Management]
    C --> E[Repayment Management]
    C --> F[Calendar & History]
    B --> G[Firebase Authentication]
    D --> H[Cloud Firestore]
    E --> H
    B --> I[Local Cache]
    J[GitHub Repository] --> K[Vercel Deployment]
```

---

## Data Organization

Expenses are organized by user in Firestore, allowing the application to maintain separate expense records for each authenticated account.

```text
users/
  └── {uid}/
      └── expenses/
          └── {expenseId}
```

Each expense record contains relevant information such as:

- Expense description
- Amount
- Date
- Expense type
- Personal or shared classification
- Repayment details, where applicable

User-specific data is associated with the authenticated user's UID.

---

## Project Structure

```text
RideLedger/
├── public/
├── src/
│   ├── components/
│   ├── App.jsx
│   ├── App.css
│   ├── firebase.js
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/hardhikjain25/RideLedger.git
cd RideLedger
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Firebase

Create a Firebase project and enable:

- Google Authentication
- Cloud Firestore

Add your Firebase configuration to the application.

### 4. Run the application

```bash
npm run dev
```

### 5. Build for production

```bash
npm run build
```

---

## Project Evolution

RideLedger was developed incrementally, evolving from a basic expense tracking approach into a more structured web application.

- **Phase 1 — Google Sheets:** Started with manually maintained expense records.
- **Phase 2 — Google Apps Script:** Introduced automation and basic functionality.
- **Phase 3 — React:** Rebuilt the interface with reusable components and interactive views.
- **Phase 4 — Firebase:** Added authentication and cloud-based data storage.
- **Phase 5 — Enhancements:** Introduced repayment tracking, dashboards, calendar and history views, themes, and responsive layouts.
- **Phase 6 — Deployment:** Deployed the application using Vercel.

This evolution helped transform a basic utility into a more maintainable and user-friendly application.

---

## Future Improvements

- Advanced expense analytics and charts
- Export expenses to CSV or Excel
- Improved filtering and search
- Notifications and reminders
- Additional expense insights

---

## Live Application

**RideLedger:** https://ride-ledger-v1.vercel.app/

---

GitHub: [@hardhikjain25](https://github.com/hardhikjain25)

---

<p align="center">
  Created with ❤️ by <a href="https://github.com/hardhikjain25">hardhikjain25</a>
</p>
