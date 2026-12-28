# 🚀 MissionBoard

MissionBoard is a full-stack web application that allows users to explore upcoming space launches, track mission details, participate in mission discussions, and save favorite launches.

Built with **Next.js**, **TypeScript**, **Tailwind CSS**, and **Supabase**, the application integrates live launch data from the SpaceDevs Launch Library API while providing a modern mission control-inspired interface.

---

## ✨ Features

### 🔐 Authentication
- Secure user registration and login
- Supabase Authentication
- Persistent user sessions
- Custom usernames
- User profiles

### 🚀 Mission Dashboard
- Browse upcoming launches
- Search, and filter by agency, rocket, or launch site
- Live countdowns
- Launch outlook: status, weather odds, agency track record, and webcasts
- NASA Astronomy Picture of the Day
- No account needed to browse
- Responsive dashboard layout

### 📄 Mission Details
- Detailed mission information
- Live countdown timer
- Mission description
- Launch status
- Rocket information
- Launch provider
- Launch site
- Mission imagery
- Favorite missions
- Add to calendar

### 💬 Mission Discussions
- Community discussion board
- Live updates as people post
- Create and delete your own comments
- View mission conversations
- Comment history

### 👤 User Profiles
- Favorite missions
- Discussion history
- User statistics
- Personalized profile page
- Optional email reminders for favorite missions

### 🎨 User Experience
- Modern dark UI
- Responsive design
- Animated astronaut loading screen
- Empty state components
- Reusable React components
- Fast page navigation

---

# 📸 Screenshots

These use sample data, not real launches.

| Dashboard | Mission details |
| --- | --- |
| ![Dashboard](screenshots/dashboard.png) | ![Mission details](screenshots/mission-details.png) |

| Discussion | Profile |
| --- | --- |
| ![Discussion](screenshots/discussion.png) | ![Profile](screenshots/profile.png) |

---

# 🛠 Tech Stack

## Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

## Backend

- Supabase
- PostgreSQL

## APIs

- SpaceDevs Launch Library API
- NASA Astronomy Picture of the Day API

## Deployment

- Vercel

## Tools

- Git
- GitHub
- VS Code

---

# 🚀 Installation

Clone the repository

```bash
git clone https://github.com/MylesGuidry/missionboard.git
```

Move into the project

```bash
cd missionboard
```

Install dependencies

```bash
npm install
```

Create a `.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
NASA_API_KEY=YOUR_NASA_API_KEY
```

Set up the database by running
[`supabase/migrations/20261228000000_schema_and_policies.sql`](supabase/migrations/20261228000000_schema_and_policies.sql)
in the Supabase SQL editor. It creates the tables and row level security
policies. On an existing database it keeps your rows but replaces the policies
on `profiles`, `favorites`, and `comments`.

Start the development server

```bash
npm run dev
```

Open

```
http://localhost:3000
```

## Email reminders (optional)

A daily Vercel cron job emails people who turned reminders on in their profile
when a favorite mission launches within a day. It needs a
[Resend](https://resend.com) account and these variables in Vercel:

```env
CRON_SECRET=A_LONG_RANDOM_STRING
RESEND_API_KEY=YOUR_RESEND_API_KEY
REMINDER_FROM_EMAIL=reminders@your-verified-domain.com
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

The service role key bypasses row level security. Never prefix it with
`NEXT_PUBLIC_` or commit it.

---

# 📁 Project Structure

```
MissionBoard
├── app                  Pages, plus the calendar and reminder routes
├── components           Reusable UI
├── lib                  Launch, NASA, calendar, and Supabase helpers
├── screenshots
└── supabase/migrations  Database schema and policies
```

---

# 🎯 Future Improvements

- User avatars
- Launch calendar
- Additional NASA integrations
- Mission analytics dashboard

---

# 💡 Why I Built This

MissionBoard was created as a portfolio project to demonstrate modern full-stack software engineering concepts through a real-world application.

The project showcases:

- Authentication with Supabase
- Database-driven features
- External API integration
- Responsive UI design
- Reusable React components
- TypeScript development
- Modern Next.js App Router architecture

---

# 📄 License

This project is licensed under the MIT License.
