# Smart Habit Tracker

A production-ready MERN stack application for tracking daily habits, streaks, and analytics.

## 🚀 Features

- **Daily Tracking**: Mark habits as completed daily.
- **Streak Logic**: Robust algorithm handling missed days and maintaining streaks.
- **Analytics**: Visualization of weekly progress and consistency using Chart.js.
- **Dark Mode**: Fully responsive dark theme.
- **Authentication**: Secure JWT-based auth.
- **Modern UI**: Glassmorphism, animations (Framer Motion), and responsive design.

## 🛠 Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, Framer Motion, Chart.js
- **Backend**: Node.js, Express.js, MongoDB (Mongoose)
- **Auth**: JWT, bcryptjs

## 📦 Installation & Run

1. **Clone the repository** (if not already local).

2. **Install Root/Backend Dependencies**:
   ```bash
   npm install
   ```

3. **Install Frontend Dependencies**:
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Environment Variables**:
   Create a `.env` file in the root folder:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/smart-habit-tracker
   JWT_SECRET=your_super_secret_jwt_key
   ```
   *Make sure MongoDB is running locally.*

5. **Run the Application**:

   You can run both server and client:

   **Terminal 1 (Backend)**:
   ```bash
   npm run server
   ```

   **Terminal 2 (Frontend)**:
   ```bash
   cd client
   npm run dev
   ```

6. **Open in Browser**:
   Visit `http://localhost:5173`

## 🧪 Testing Streak Logic

1. Create a habit.
2. Mark it as done.
3. Check the database (HabitLog) and manually change the `date` to yesterday.
4. Refresh and mark it done again today.
5. Observe the streak increase to 2.

## 📜 Deployment Checklist

- [ ] Set `NODE_ENV` to `production`.
- [ ] Use a cloud MongoDB (Atlas).
- [ ] Build React app: `cd client && npm run build`.
- [ ] Serve static files from backend `public` folder or use Nginx.
- [ ] Secure headers with `helmet` (already included).
