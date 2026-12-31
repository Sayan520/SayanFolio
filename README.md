
# 💼 SayanFolio

**🔗 Live site: [sayan-folio.vercel.app](https://sayan-folio.vercel.app/)**

![Sayan's Portfolio Screenshot](SayanFoliov2.jpg)

A modern portfolio built with Astro, GSAP and Canvas ASCII animation (see below), with a Python Flask + SQL Server backend for the contact form. SayanFolio showcases projects, experience, and a small playable lab.

> **Status:** the new frontend is deployed on Vercel. The contact form needs the backend to be hosted before it works in production (see [TODO.md](TODO.md)).

---

## ✨ New frontend (`web/`)

The portfolio has been redesigned in [`web/`](web/) with an editorial, ASCII-driven look and scroll/page animations, and is deployed on Vercel (project Root Directory: `web`). The original static site in `frontend/` is kept alongside it for now, and the original screenshot is still in `SayanFolio.jpg`.

**Stack:** [Astro](https://astro.build) · [GSAP](https://gsap.com) (+ ScrollTrigger) · [Lenis](https://lenis.darkroom.engineering) smooth scroll · TypeScript · Canvas 2D · Web Audio

**Pages:** Home (ASCII portrait hero, skill-chip marquee, selected work) · About · Work (+ a case page per project) · Lab — *Curious Machines* (Snakes & Ladders) · Contact

**Skill chips:** the home page has a two-row marquee of skill chips (icon + label). The rows run in opposite directions, speed up and reverse with your scroll speed, and pause when you hover a row. Skills and their icons come from `web/src/data/profile.ts` and `web/src/data/icons.ts`; with reduced motion the chips are shown as a static, wrapped list.

**Highlights:** boot loader and text-scramble headlines, a canvas ASCII portrait that reacts to the cursor, an ASCII fill page transition, pixel-dissolve project previews, light/dark theme, optional UI sound (off by default), and `prefers-reduced-motion` support.

### 🎲 Lab — *Curious Machines*

A small playground page. Machine **M001** is a Snakes & Ladders game (you vs AutoBot) with lots of motion:

- **Dice tumble:** the dice spins, bounces and pops on every roll, and pulses when it is your turn.
- **Hopping tokens:** tokens hop square by square with a shadow, and a ripple where they land.
- **Ladders and snakes:** a token climbs a ladder rung by rung with a sparkle trail, and slides down a snake along its curve with a glowing path and a board "bite" shake.
- **Tap to wake:** click any ladder or snake on the board to light it up with a glow and sparkles.
- **Full-screen victory:** whoever wins (you or AutoBot), a full-screen 🎉🎊 overlay appears with a confetti show from the corners and centre, then confetti rain. Use **Play again** or **Close**, or press Esc.
- All of it respects `prefers-reduced-motion` (animations are skipped, the win screen is shown without confetti), and sounds play only if you switch sound on.

Code: `web/src/scripts/lab-game.ts` (game and effects), `web/src/scripts/lab-win.ts` (victory overlay and confetti), `web/src/pages/lab.astro`.

```bash
cd web
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in web/dist
```

**Deploying:** import the repo on Vercel and set the Root Directory to `web` (Astro preset, default build `npm run build` and output `dist`). Do not import `backend/` as it is today, because it needs a local SQL Server.

The contact form posts to the Flask backend below. Point it at your API with `PUBLIC_API_URL` (copy `web/.env.example` to `web/.env`); it defaults to `http://localhost:5000`.

Content lives in `web/src/data/` (`profile.ts`, `projects.ts`). The project summaries there were drafted from screenshots — edit them freely. The ASCII portrait grid (`portrait.json`) was generated offline from the photo.

---

## 📁 Project Structure

```
SayanFolio/
├── web/                   # NEW Astro site (deployed on Vercel)
│   ├── src/pages/         # Home, About, Work (+ case pages), Lab, Contact
│   ├── src/components/    # Nav, Cursor, project rows, hover preview
│   ├── src/scripts/       # GSAP/Lenis, ASCII portrait, transition, sound, game
│   ├── src/data/          # profile.ts, projects.ts, portrait.json
│   └── public/projects/   # Project images
│
├── backend/               # Flask backend for handling form submissions
│   ├── app.py             # Main Flask application
│   ├── .env               # Environment variables (DB config)
│   ├── requirements.txt   # Python dependencies
│
├── frontend/              # Original static site (kept for reference)
│   ├── index.html
│   ├── about.html
│   ├── contact.html
│   ├── portfolio.html
│   ├── game.html
│   ├── assets/images/     # Images and icons
│   ├── styles/            # SCSS and CSS files
│   ├── scripts/           # JavaScript functionality
│   └── README.md
│
├── TODO.md                # Deferred work (backend deployment, content checks)
├── SayanFolio.jpg         # Original site screenshot
├── SayanFoliov2.jpg       # New site screenshot
├── .gitignore
└── README.md              # Project description
```

---

## 🌐 Original Frontend Features (`frontend/`)

- **Responsive Design** using SCSS with media queries.
- **Interactive Navigation** and dynamic highlighting.
- **Theme Toggle** (Light/Dark mode).
- **Contact Form** with animated feedback popups.
- **Project Portfolio** and Timeline sections.
- **Custom Game Page** for interactive demo.

---

## ⚙️ Backend Features

- **Flask REST API** to receive form submissions from contact page.
- **Environment Variables** via `.env` for database security.
- **Database Support** SQL Server (via `pyodbc`).
- **CORS Enabled** for cross-origin frontend-backend communication.
- **Local only for now:** it uses SQL Server with Windows trusted authentication, so it is not hosted yet (see [TODO.md](TODO.md)).
- **JSON Response** for success or failure messages.

---

## 📦 Setup Instructions

### 🚀 Frontend (Astro, recommended)

```bash
cd web
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in web/dist
```

Optional: copy `web/.env.example` to `web/.env` and set `PUBLIC_API_URL` to your backend URL for the contact form.

### 🗂 Frontend (original static site)

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Open `index.html` in a browser or host with any static server:
   ```bash
   live-server
   ```

### ⚙️ Backend (Flask)

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Create a `.env` file:
   ```env
   SQL_SERVER=YOUR_SERVER
   SQL_DATABASE=YOUR_DATABASE
   SQL_USERNAME=YOUR_USERNAME
   SQL_PASSWORD=YOUR_PASSWORD
   SQL_DRIVER=ODBC Driver 17 for SQL Server
   ```

4. Run the server:
   ```bash
   python app.py
   ```

> The server runs at `http://localhost:5000` and handles POST requests from the contact form.

---

## 📩 Contact Form Flow

1. User fills in the contact form (`web/src/pages/contact.astro`, or `contact.html` in the original site).
2. Form data is sent via JavaScript to `/api/contact` endpoint.
3. Flask backend validates and stores the message in the SQL database.
4. A popup message appears (green for success, red for failure).

---

## 🛠 Tech Stack

- **New frontend (`web/`):** Astro, TypeScript, GSAP + ScrollTrigger, Lenis, Canvas 2D, Web Audio
- **Hosting:** Vercel (frontend)
- **Original frontend (`frontend/`):** HTML5, SCSS, JavaScript
- **Backend:** Python 3, Flask, pyodbc
- **Database:** Microsoft SQL Server
- **Others:** dotenv, CORS, FontAwesome

---

## 📄 License

This project is licensed under the MIT License.  
Feel free to fork, use, and contribute to improve it further.

---

## 🙌 Acknowledgements

- [FontAwesome](https://fontawesome.com/)
- [Google Fonts](https://fonts.google.com/)
- [Astro](https://astro.build/), [GSAP](https://gsap.com/), [Lenis](https://lenis.darkroom.engineering/)
- [Flask](https://flask.palletsprojects.com/)
- [SCSS](https://sass-lang.com/)

---

> Designed & Developed by Sayan Ghosh
