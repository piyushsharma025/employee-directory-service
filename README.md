# employee-directory-service
Full-stack Employee Directory application built with Java, Spring Boot, React, and PostgreSQL.

This guide explains how to run the **Employee Directory** app on your computer.

---

## What You Need Before Starting

1. **Java** (to run the backend)
2. **Maven** (or use `./mvnw` / `.\mvnw.cmd` inside the backend folder)
3. **Node.js** (to run the frontend)
4. **Database** (PostgreSQL / MySQL / SQLite — check your `backend/src/main/resources/application.properties` file)

---

## Step 1: Start the Backend 

1. Open your terminal / PowerShell and go to the `backend` folder:
   ```bash
   cd backend
   ```
2. Make sure your database is running and your settings in `src/main/resources/application.properties` match your local database.
3. Start the backend server:
   ```bash
   ./mvnw spring-boot:run
   ```
   *(On Windows PowerShell, you can also run `.\mvnw.cmd spring-boot:run` or `mvn spring-boot:run`.)*
4. Wait until you see a message that the server has started (usually on `http://localhost:8080`). Leave this terminal open!

---

## Step 2: Start the Frontend (The Screen You See)

1. Open a **new** terminal / PowerShell window and go to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install the required packages (only needed the first time):
   ```bash
   npm install
   ```
3. Start the frontend app:
   ```bash
   npm run dev
   ```
4. Open the link shown in the terminal (usually `http://localhost:5173`) in your web browser.

---

## Step 3: Try It Out!

- Search for employees by name or email.
- Filter by department or status (`ACTIVE` / `INACTIVE`).
- Add a new employee, edit an existing one, or deactivate someone (with confirmation).

---

## Simple Choices & Assumptions

- **Backend & Frontend split:** Backend handles data, validation, and saving to the database; frontend shows the tables, filters, and forms.
- **Soft deactivation:** Deactivating an employee keeps their record in the system and marks status as `INACTIVE` instead of deleting it.
