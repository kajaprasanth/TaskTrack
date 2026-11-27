# TaskTrack – Productivity Dashboard

TaskTrack is a simple and user-friendly productivity management web application that helps users organize their daily tasks, manage priorities, and track their progress.

## Features

- **Dashboard:** View total, completed, and pending tasks.
- **Task Management:** Add, edit, delete, and complete tasks.
- **Priority Management:** Organize tasks into High, Medium, and Low priority.
- **Task Filtering:** Filter tasks based on their status and priority.
- **Search:** Find tasks easily.
- **Notifications:** View pending task notifications.
- **Settings:** Customize workspace preferences.
- **Responsive Design:** Use the application on desktop, tablet, and mobile screens.

## Technologies Used

- HTML5 – Structure of the application.
- CSS3 – Styling and responsive design.
- JavaScript – Frontend functionality and interactions.
- Node.js – Backend runtime environment.
- Express.js – Backend server and REST API.
- JSON – Local file-based task storage.

## Project Structure

```text
TaskTrack/
│
├── data/
│   └── tasks.json
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── server.js
├── package.json
├── package-lock.json
└── .gitignore
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the project folder

```bash
cd TaskTrack
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the application

```bash
npm run dev
```

### 5. Open in your browser

```text
http://localhost:3000
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check server status |
| GET | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

## Data Storage

TaskTrack uses a local JSON file (`data/tasks.json`) to store task information. This makes the project simple to set up without requiring an external database.

## Future Improvements

- User authentication and login.
- Cloud database integration.
- Due dates and reminders.
- Advanced productivity analytics.
- Dark mode.

## Author

Developed as a Full Stack Web Development project.

---

**TaskTrack – Plan, Prioritize and Accomplish Your Goals.**