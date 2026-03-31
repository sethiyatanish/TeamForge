# 🚀 TeamForge SaaS Platform

## 📌 1. Project Overview

TeamForge is a SaaS-based platform designed to manage companies, agents, projects, and financial analytics.  
It enables organizations to track operational costs and evaluate profitability in real-time.

---

## 🎯 2. Objectives

- Manage companies and agents efficiently
- Track project assignments
- Monitor company expenses
- Calculate financial summaries (profit/loss)
- Implement secure authentication using JWT

---

## 🧱 3. Tech Stack

### 🔹 Backend
- Java
- Spring Boot
- Spring Security
- JWT Authentication
- Hibernate (JPA)

### 🔹 Frontend
- React (Vite)
- Axios

### 🔹 Database
- PostgreSQL

---

## 🏗️ 4. System Architecture

Frontend (React) → REST API → Backend (Spring Boot) → Database (PostgreSQL)

---

## 🔐 5. Authentication & Authorization

- JWT-based authentication system
- Two roles:
  - **Admin**
  - **Agent**

### 🔹 Flow:
1. User logs in
2. JWT token is generated
3. Token is sent in Authorization header:
   Authorization: Bearer <token>
4. Backend validates token using JwtAuthFilter

---

## 👤 6. User Roles & Permissions

| Role   | Permissions |
|--------|------------|
| Admin  | Create Company, Create Agent |
| Agent  | View own company, Manage Projects, Add Expenses |

---

## 🏢 7. Core Modules

---

### 🔹 7.1 Company Module

- Admin creates company
- Each agent is linked to a company
- Agent can view only their company

---

### 🔹 7.2 Agent Module

- Created by Admin
- Linked with company
- Can login and access restricted APIs

---

### 🔹 7.3 Project Module

- Only agents can create projects
- Each project belongs to an agent

---

### 🔹 7.4 Expense Module (🔥 Key Feature)

Tracks company expenses:

- Office Rent
- Laptop Cost
- Electricity Bill

---

### 🔹 7.5 Financial Summary Module (🔥 Highlight)

Calculates:

- Total Expense
- Total Revenue
- Profit / Loss
- Per-Agent Cost

---

## 💰 8. Business Logic

### 🔹 Total Expense Calculation

```
Total Expense = officeRent + laptopCost + electricityBill
```

---

### 🔹 Profit Calculation

```
Profit = totalRevenue - totalExpense
```

---

### 🔹 Per Agent Cost

```
Per Agent Cost = Total Expense / Number of Agents
```

---

## 🗄️ 9. Database Design

### 🏢 Company Table
- id
- name
- revenue

---

### 👤 Agent Table
- id
- name
- email
- password
- company_id (FK)

---

### 📁 Project Table
- id
- name
- cost
- agent_id (FK)

---

### 💰 Expense Table
- id
- office_rent
- laptop_cost
- electricity_bill
- company_id (FK)

---

## 🔌 10. API Overview

---

### 🔐 Authentication APIs

#### Login
POST /api/v1/auth/login

---

### 🏢 Company APIs

#### Get Own Company (Agent)
GET /api/v1/companies/me

---

### 👤 Agent APIs

#### Create Agent (Admin)
POST /api/v1/agents

---

### 📁 Project APIs

#### Create Project (Agent)
POST /api/v1/projects

---

### 💰 Expense APIs

#### Add Expense
POST /api/v1/expenses

---

### 📊 Financial APIs

#### Get Summary
GET /api/v1/finance/summary

---

## ⚙️ 11. Setup Instructions

---

### 🔹 Backend Setup

1. Install PostgreSQL
2. Create database:

```sql
CREATE DATABASE teamforge_db;
```

3. Configure application.properties:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/teamforge_db
spring.datasource.username=postgres
spring.datasource.password=your_password
spring.jpa.hibernate.ddl-auto=update
```

4. Run Spring Boot application

---

### 🔹 Frontend Setup

```bash
npm install
npm run dev
```

---

## 🔄 12. Application Flow

1. Admin logs in
2. Admin creates company
3. Admin creates agent linked to company
4. Agent logs in
5. Agent:
   - Creates projects
   - Adds expenses
6. System calculates financial summary

---

## ⚠️ 13. Error Handling

### Unauthorized

```json
{
  "status": "error",
  "message": "Unauthorized - token missing or invalid"
}
```

---

### Forbidden

```json
{
  "status": "error",
  "message": "Access denied - insufficient permissions"
}
```

---

## 🚀 14. Future Enhancements

- Dashboard analytics (charts)
- Multi-company support
- Role-based UI
- Cloud deployment (AWS)

---

## 👨‍💻 15. Author

**Tarun**  
Full Stack Developer (Java + React)

---

## 📌 16. Conclusion

TeamForge demonstrates a real-world SaaS architecture with:

- Secure authentication
- Role-based access control
- Financial analytics
- Scalable backend design
