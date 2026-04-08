# AwaazAI: AI-Powered Grievance Redressal System 🏛️🤖

**AwaazAI** is a premium, modern grievance redressal platform designed to bridge the gap between citizens and authorities. Built with a high-performance MERN stack (Next.js, Node.js, Express, MongoDB), it leverages **Google Gemini AI** and **Machine Learning** to automate the classification, prioritization, and resolution of public complaints.

---

## ✨ Features

- **GenAI Resolution**: Integrated LangChain with Google Gemini for automated resolution suggestions.
- **ML Classification**: Replaced the Python training script with a dedicated ML module that supports model versioning via Pickle.
- **Super Login Experience**: Visually premium login gate with dark theme, dynamic background effects, and role selection (Citizen/Admin).
- **EDA Dashboard**: A new React dashboard using Chart.js to visualize grievance metrics and trends.
- **Role-Based Access**: Secure admin dashboard with protected routes and intelligent redirection.

---

## 🛠️ Installation & Setup

### Prerequisites

Ensure you have the following installed:

- [Node.js](https://nodejs.org/) & npm
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) (Run locally on port 27017)
- [Python 3.x](https://www.python.org/)

### Quick Start

#### 1. Clone & Install

```sh
# Clone the repository
git clone https://github.com/Harsha-1707/Awaaz-AI.git
cd Awaaz-AI

# Install all dependencies (Client & Server)
npm run install:all
```

#### 2. Environment Configuration

Create a `.env` file in the `Server/` directory:

```env
GOOGLE_API_KEY=your_gemini_api_key
PORT=8000
MONGODB_URI=mongodb://127.0.0.1:27017/IIITLU
```

#### 3. Database Seeding

Create the Super Admin and Citizen accounts:

```sh
npm run seed
```

#### 4. Running the App

Start both Frontend and Backend concurrently:

```sh
npm run dev
```

---

## 🛡️ Usage & Credentials

### Super Admin Access

- **URL**: `http://localhost:3000/login?mode=admin`
- **Username**: `admin_super`
- **Password**: `AdminSuperPassword123`

### Citizen Access

- **URL**: `http://localhost:3000/login`
- **Username**: `citizen_super`
- **Password**: `CitizenSuperPassword123`

---

## 🏗️ Project Structure

- **/Client**: Next.js frontend application.
- **/Server**: Express/Node.js backend API.
- **/ml/data**: Machine learning scripts and datasets.

---

## 📈 Tech Stack

- **Frontend**: Next.js, React, Tailwind CSS, Chart.js, Lucide-React, Framer Motion
- **Backend**: Express, Node.js, LangChain, Google Gemini AI
- **Database**: MongoDB
- **ML**: Python, Scikit-learn, Pandas

---

## 📜 License

This project is licensed under the MIT License.
