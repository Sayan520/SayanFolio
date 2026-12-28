
# 💼 SayanFolio

![Sayan's Portfolio Screenshot](SayanFolio.jpg)

A modern and responsive portfolio website built with HTML, CSS (SCSS), JavaScript, and Python Flask along with SQL Server. SayanFolio showcases projects, experience, and allows users to contact via a functional backend API that stores messages in a database.

---

## ✨ New frontend (`web/`)

The portfolio is being redesigned in [`web/`](web/) with an editorial, ASCII-driven look and scroll/page animations. The original static site in `frontend/` is kept alongside it for now.

**Stack:** [Astro](https://astro.build) · [GSAP](https://gsap.com) (+ ScrollTrigger) · [Lenis](https://lenis.darkroom.engineering) smooth scroll · TypeScript · Canvas 2D · Web Audio

**Pages:** Home (ASCII portrait hero, tools marquee, selected work) · About · Work (+ a case page per project) · Lab (Snakes & Ladders) · Contact

**Highlights:** boot loader and text-scramble headlines, a canvas ASCII portrait that reacts to the cursor, an ASCII fill page transition, pixel-dissolve project previews, light/dark theme, optional UI sound (off by default), and `prefers-reduced-motion` support.

```bash
cd web
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in web/dist
```

The contact form posts to the Flask backend below. Point it at your API with `PUBLIC_API_URL` (copy `web/.env.example` to `web/.env`); it defaults to `http://localhost:5000`.

Content lives in `web/src/data/` (`profile.ts`, `projects.ts`). The project summaries there were drafted from screenshots — edit them freely. The ASCII portrait grid (`portrait.json`) was generated offline from the photo.

---

## 📁 Project Structure (original site)

```
SayanFolio/
├── backend/               # Flask backend for handling form submissions
│   ├── app.py             # Main Flask application
│   ├── .env               # Environment variables (DB config)
│   ├── requirements.txt   # Python dependencies
│
├── frontend/              # Static frontend pages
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
├── .gitignore
├── README.md              # Project description
└── LICENSE                # License file (optional)
```

---

## 🌐 Frontend Features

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
- **JSON Response** for success or failure messages.

---

## 📦 Setup Instructions

### 🚀 Frontend (Static)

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

1. User fills in contact form in `contact.html`.
2. Form data is sent via JavaScript to `/api/contact` endpoint.
3. Flask backend validates and stores the message in the SQL database.
4. A popup message appears (green for success, red for failure).

---

## 🛠 Tech Stack

- **Frontend:** HTML5, SCSS, JavaScript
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
- [Flask](https://flask.palletsprojects.com/)
- [SCSS](https://sass-lang.com/)

---

> Designed & Developed by Sayan Ghosh
