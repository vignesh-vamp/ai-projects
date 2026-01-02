# Smart Habit Tracker - Resume & Interview Guide

## 💼 Project Description (For Resume)
**Full-Stack Smart Habit Tracker** | *MERN Stack, Chart.js, Tailwind CSS*
- Designed and built a scalable RESTful API handling **complex date logic** for calculating user streaks and consistency scores with **O(1)** lookup performance optimization.
- Implemented **JWT authentication** and secure password hashing ensuring data privacy for multi-user support.
- Developed a highly responsive frontend with **React & Tailwind CSS**, featuring dark mode, optimistic UI updates, and interactive data visualizations.
- Reduced database load by using **MongoDB Aggregation Pipelines** for real-time analytics instead of client-side processing.

## 🎤 Common Interview Questions

### 1. How did you handle the streak calculation?
**Answer**: "I implemented a robust check in the backend. When a user marks a habit as 'done', I normalize the date to UTC midnight. I then query the most recent log. If it was yesterday, I increment the streak. If it was older, I reset it to 1. I also maintain a caching field `currentStreak` on the Habit document to avoid traversing the entire log history every time, ensuring read efficiency."

### 2. Why did you choose JWT over Session Auth?
**Answer**: "JWT allows for a stateless architecture, making the application easier to scale horizontally. It also enables easier integration with mobile apps in the future. I store the JWT on the client (secured properly) and verify it on protected routes using middleware."

### 3. How do you handle Timezones?
**Answer**: "In this MVP, I normalize dates to the user's local day start (00:00:00) before sending to the backend, or the backend normalizes to UTC. For a global production app, I would store all logs in UTC and convert to the user's timezone on the frontend using `date-fns`."

### 4. How did you optimize the frontend performance?
**Answer**: "I used optimistic UI updates. When a user toggles a habit, the UI updates instantly while the request is sent in the background. If the request fails, I revert the state and show an error toast. This provides a perceived zero-latency experience."
