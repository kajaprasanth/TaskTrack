
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// File path
const dataFile = path.join(__dirname, "data", "tasks.json");

// Read tasks
function readTasks() {
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

// Save tasks
function saveTasks(tasks) {
    fs.writeFileSync(dataFile, JSON.stringify(tasks, null, 2));
}

// Test API
app.get("/api/health", (req, res) => {
    res.json({
        message: "TaskTrack backend is running successfully!"
    });
});

// GET - View all tasks
app.get("/api/tasks", (req, res) => {
    const tasks = readTasks();
    res.json(tasks);
});

// POST - Add a task
app.post("/api/tasks", (req, res) => {
    const { title, priority } = req.body;

    if (!title || !title.trim()) {
        return res.status(400).json({
            message: "Task title is required"
        });
    }

    const tasks = readTasks();

    const newTask = {
        id: Date.now().toString(),
        title: title.trim(),
        priority: priority || "Medium",
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    saveTasks(tasks);

    res.status(201).json(newTask);
});

// PUT - Update a task
app.put("/api/tasks/:id", (req, res) => {
    const tasks = readTasks();

    const task = tasks.find(t => t.id === req.params.id);

    if (!task) {
        return res.status(404).json({
            message: "Task not found"
        });
    }

    const { title, priority, completed } = req.body;

    if (title !== undefined) {
        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Task title cannot be empty"
            });
        }
        task.title = title.trim();
    }

    if (priority !== undefined) {
        task.priority = priority;
    }

    if (completed !== undefined) {
        task.completed = completed;
    }

    saveTasks(tasks);
    res.json(task);
});

// DELETE - Delete a task
app.delete("/api/tasks/:id", (req, res) => {
    const tasks = readTasks();

    const updatedTasks = tasks.filter(
        t => t.id !== req.params.id
    );

    if (tasks.length === updatedTasks.length) {
        return res.status(404).json({
            message: "Task not found"
        });
    }

    saveTasks(updatedTasks);

    res.json({
        message: "Task deleted successfully"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`TaskTrack server running at http://localhost:${PORT}`);
});
