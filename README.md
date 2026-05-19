# AI-Based Smart Complaint Management System

A full-stack MERN (MongoDB, Express, React, Node.js) application designed to allow users to seamlessly register and track complaints online. This system integrates artificial intelligence to evaluate complaint urgency, suggest the relevant handling department, provide concise summaries, and generate automated responses.

## 🚀 Key Features
- **Secure Authentication**: JWT-based authentication with bcrypt password hashing.
- **Complaint Registration & Tracking**: Users can submit detailed complaints, filter by category, and search by location.
- **AI-Powered Analysis**: Automatically categorizes complaints (Urgency, Department) and creates a summary using the Google Gemini AI.
- **Premium User Interface**: Features a dynamic, glassmorphism design with responsive components and modern typography.
- **Role-based Status Updates**: Administrators can update complaint statuses (Pending, In Progress, Resolved, Closed).

## 🛠️ Technology Stack
- **Frontend**: React.js, Vite, Vanilla CSS (Glassmorphism), Lucide React
- **Backend**: Node.js, Express.js (Single-file `index.js` architecture as required)
- **Database**: MongoDB Atlas (Mongoose ORM)
- **AI Integration**: `@google/genai` (Google Gemini)

---

## 💻 Local Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/Mahadevan-pillai/AI_FSD_ESE.git
cd AI_FSD_ESE
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` directory with the following variables:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key  # Optional: falls back to mock logic if empty
```
Start the backend server:
```bash
node index.js
```

### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
Navigate to `http://localhost:5173` in your browser.

---

## 🌐 Deployment (Render)

### Backend Deployment (Web Service)
1. Set the **Root Directory** to `backend`.
2. Build Command: `npm install`
3. Start Command: `node index.js`
4. Add Environment Variables: `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`.

### Frontend Deployment (Static Site)
1. Set the **Root Directory** to `frontend`.
2. Build Command: `npm run build`
3. Publish Directory: `dist`
4. *Remember to update backend API URLs in frontend code from localhost to your live backend URL before deploying!*
