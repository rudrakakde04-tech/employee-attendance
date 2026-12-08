# Employee Attendance & Wage Management System

A responsive web application designed to streamline employee attendance tracking, manage wage calculations, and oversee workforce records with real-time cloud synchronization.

🌐 **Live Website:** [Employee-Attendance](https://employee-attendance-398b0.web.app/index.html)

## 🚀 Features

* **User Authentication:** Secure login, user registration (`signup.html`), and password recovery (`forgot-password.html`) powered by Firebase Authentication.
* **Interactive Dashboard:** Centralized control panel (`dashboard.html`) to view, log, and manage employee attendance records.
* **Real-Time Database:** Instant data storage and retrieval via Firebase Cloud Firestore (`firebase-config.js`).
* **Automated CI/CD Deployment:** Pre-configured GitHub Actions workflow (`.github/workflows`) for seamless deployment to Firebase Hosting.
* **Responsive Design:** Clean, mobile-friendly user interface styled with custom CSS (`style.css`).

## 🛠️ Tech Stack

* **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
* **Backend / BaaS:** Firebase (Authentication, Cloud Firestore, Hosting)
* **DevOps:** GitHub Actions

## 📂 Project Structure

```text
├── .github/workflows/    # Automated Firebase Hosting deployment workflows
├── auth.js               # Authentication logic (Login, Signup, Password Reset)
├── dashboard.html        # Main administrative & attendance dashboard UI
├── dashboard.js          # Core logic for attendance tracking & data handling
├── firebase-config.js    # Firebase SDK initialization and configuration
├── firebase.json         # Firebase Hosting configuration
├── forgot-password.html  # Password recovery page
├── index.html            # Landing / Login page
├── signup.html           # New user registration page
└── style.css             # Global stylesheet
