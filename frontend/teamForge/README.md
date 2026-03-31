# TeamForge Frontend (SaaS Platform)

A modern SaaS-based platform to manage companies, agents, projects, and financial analytics.

---

## Project Overview

TeamForge is a full-stack SaaS application that allows organizations to:

- Manage companies and agents
- Track projects assigned to agents
- Monitor company expenses
- Calculate financial summaries (profit/loss analysis)

---

##  Tech Stack

- ⚛️ React (Vite)
- 📡 Axios (API handling)
- 🎨 CSS / Tailwind (UI Styling)
- 🔐 JWT Authentication
- 🌐 REST APIs (Spring Boot Backend)

---

## Features

### Authentication
- Admin & Agent login
- JWT-based authentication
- Secure API communication

### Company Management
- View company details
- Agent-specific company access

###  Project Management
- Agents can manage their projects
- Track project types and assignments

### Financial Summary ( Highlight Feature)
- Calculate total expenses:
  - Office rent
  - Laptop cost
  - Electricity bill
- Calculate total revenue
- Profit/Loss analysis
- Per-agent cost insights

---

##  Folder Structure

src/
├── assets/ # Images & static files
├── components/ # Reusable UI components
├── pages/ # Screens (Login, Dashboard)
├── services/ # API calls (Axios)
├── utils/ # Helper functions
├── context/ # Auth state (if used)
├── App.jsx
└── main.jsx


---
## API Integration

All API calls are handled via `services/` folder.

Example:

```js
// authService.js
import axios from "axios";

const API = "http://localhost:8080/api/v1";

export const login = (data) => {
  return axios.post(`${API}/auth/login`, data);
};
