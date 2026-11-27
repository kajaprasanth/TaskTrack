
// ==========================================
// TASKTRACK - PRODUCTIVITY DASHBOARD
// ==========================================

const API_URL = "/api/tasks";

let tasks = [];
let editingTaskId = null;
let currentStatusFilter = "all";


// ==========================================
// HTML ELEMENTS
// ==========================================

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskPriority = document.getElementById("taskPriority");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");
const analyticsCompleted = document.getElementById("analyticsCompleted");

const saveTaskBtn = document.getElementById("saveTaskBtn");
const cancelTaskBtn = document.getElementById("cancelTaskBtn");
const formTitle = document.getElementById("formTitle");

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");


// ==========================================
// OPEN TASK FORM
// ==========================================

function openTaskForm() {

    editingTaskId = null;

    taskForm.reset();

    const savedPriority =
        localStorage.getItem("taskTrackPriority");

    taskPriority.value = savedPriority || "Medium";

    formTitle.textContent = "Create a New Task";
    saveTaskBtn.textContent = "Save Task";

    taskForm.classList.remove("hidden");

    taskTitle.focus();
}


// ==========================================
// CLOSE TASK FORM
// ==========================================

function closeTaskForm() {

    taskForm.classList.add("hidden");

    taskForm.reset();

    editingTaskId = null;
}


// ==========================================
// LOAD TASKS FROM BACKEND
// ==========================================

async function loadTasks() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load tasks.");
        }

        tasks = await response.json();

        renderTasks();

        updateDashboard();

    } catch (error) {

        console.error("Loading error:", error);

        alert("Unable to load tasks. Please check your server.");
    }
}


// ==========================================
// ADD OR UPDATE TASK
// ==========================================

async function saveTask(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const priority = taskPriority.value;

    if (!title) {

        alert("Please enter a task name.");

        return;
    }

    const taskData = {
        title: title,
        priority: priority
    };

    try {

        saveTaskBtn.disabled = true;
        saveTaskBtn.textContent = "Saving...";

        let response;

        if (editingTaskId !== null) {

            response = await fetch(
                `${API_URL}/${encodeURIComponent(editingTaskId)}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(taskData)
                }
            );

        } else {

            response = await fetch(API_URL, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(taskData)

            });
        }

        if (!response.ok) {

            throw new Error("Unable to save task.");
        }

        closeTaskForm();

        await loadTasks();

    } catch (error) {

        alert(error.message);

    } finally {

        saveTaskBtn.disabled = false;

        saveTaskBtn.textContent =
            editingTaskId !== null ? "Update Task" : "Save Task";
    }
}


// ==========================================
// DISPLAY TASKS
// ==========================================

function renderTasks() {

    if (!taskList) return;

    const searchText = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    const selectedPriority = priorityFilter
        ? priorityFilter.value.toLowerCase()
        : "all";

    const filteredTasks = tasks.filter(task => {

        const matchesSearch = task.title
            .toLowerCase()
            .includes(searchText);

        const matchesPriority =
            selectedPriority === "all" ||
            task.priority.toLowerCase() === selectedPriority;

        const matchesStatus =
            currentStatusFilter === "all" ||
            (currentStatusFilter === "pending" && !task.completed) ||
            (currentStatusFilter === "completed" && task.completed);

        return matchesSearch && matchesPriority && matchesStatus;
    });

    taskList.innerHTML = "";

    if (filteredTasks.length === 0) {

        if (emptyState) {
            emptyState.classList.remove("hidden");
        }

        return;
    }

    if (emptyState) {
        emptyState.classList.add("hidden");
    }

    filteredTasks.forEach(task => {

        const isCompleted = task.completed === true;

        const item = document.createElement("div");

        item.className =
            `task-item ${isCompleted ? "completed" : ""}`;


        // TASK DETAILS

        const left = document.createElement("div");

        left.className = "task-item-left";


        // COMPLETION CHECKBOX

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = isCompleted;

        checkbox.title = "Mark task as completed";

        checkbox.addEventListener("change", () => {

            toggleTask(task.id, checkbox.checked);

        });


        // TASK TITLE

        const details = document.createElement("div");

        const heading = document.createElement("h3");

        heading.textContent = task.title;


        // PRIORITY AND STATUS

        const meta = document.createElement("div");

        meta.className = "task-meta";

        const priority = document.createElement("span");

        priority.className = `priority ${task.priority}`;

        priority.textContent = `${task.priority} Priority`;

        const status = document.createElement("span");

        status.className = "task-status";

        status.textContent =
            isCompleted ? "Completed" : "Pending";


        meta.append(priority, status);

        details.append(heading, meta);

        left.append(checkbox, details);


        // EDIT AND DELETE BUTTONS

        const actions = document.createElement("div");

        actions.className = "task-actions";


        // EDIT BUTTON

        const editButton = document.createElement("button");

        editButton.type = "button";

        editButton.textContent = "✎";

        editButton.title = "Edit task";

        editButton.addEventListener("click", () => {

            editTask(task.id);

        });


        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.textContent = "🗑";

        deleteButton.title = "Delete task";

        deleteButton.addEventListener("click", () => {

            deleteTask(task.id);

        });


        actions.append(editButton, deleteButton);

        item.append(left, actions);

        taskList.appendChild(item);

    });
}


// ==========================================
// UPDATE DASHBOARD STATISTICS
// ==========================================

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed === true
    ).length;

    const pending = total - completed;

    if (totalTasks) {
        totalTasks.textContent = total;
    }

    if (pendingTasks) {
        pendingTasks.textContent = pending;
    }

    if (completedTasks) {
        completedTasks.textContent = completed;
    }

    if (analyticsCompleted) {
        analyticsCompleted.textContent = completed;
    }
}


// ==========================================
// EDIT TASK
// ==========================================

function editTask(id) {

    const task = tasks.find(
        task => String(task.id) === String(id)
    );

    if (!task) return;

    editingTaskId = id;

    taskTitle.value = task.title;

    taskPriority.value = task.priority;

    formTitle.textContent = "Edit Your Task";

    saveTaskBtn.textContent = "Update Task";

    taskForm.classList.remove("hidden");

    taskTitle.focus();
}


// ==========================================
// DELETE TASK
// ==========================================

async function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {

            throw new Error("Unable to delete task.");
        }

        await loadTasks();

    } catch (error) {

        alert(error.message);
    }
}


// ==========================================
// COMPLETE OR UNCOMPLETE TASK
// ==========================================

async function toggleTask(id, completed) {

    try {

        // Backend supports PUT for updating tasks

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    completed: completed
                })
            }
        );

        if (!response.ok) {

            throw new Error("Unable to update task status.");
        }

        await loadTasks();

    } catch (error) {

        alert(error.message);

        await loadTasks();
    }
}


// ==========================================
// SIDEBAR NAVIGATION
// ==========================================

const dashboardView = document.getElementById("dashboardView");

const settingsView = document.getElementById("settingsView");

const helpView = document.getElementById("helpView");


document.querySelectorAll("[data-view]").forEach(link => {

    link.addEventListener("click", event => {

        event.preventDefault();

        const view = link.dataset.view;


        // UPDATE ACTIVE SIDEBAR LINK

        document.querySelectorAll("[data-view]").forEach(item => {

            item.classList.remove("active");

        });

        link.classList.add("active");


        // HIDE ALL MAIN VIEWS

        dashboardView.classList.add("hidden");

        settingsView.classList.add("hidden");

        helpView.classList.add("hidden");


        // OPEN SETTINGS

        if (view === "settings") {

            settingsView.classList.remove("hidden");

        }

        // OPEN HELP

        else if (view === "help") {

            helpView.classList.remove("hidden");

        }

        // OPEN DASHBOARD AND TASK FILTERS

        else {

            dashboardView.classList.remove("hidden");

            if (view === "pending" || view === "completed") {

                currentStatusFilter = view;

            } else {

                currentStatusFilter = "all";
            }

            if (
                view === "all-tasks" ||
                view === "pending" ||
                view === "completed"
            ) {

                document.getElementById("taskSection")
                    ?.scrollIntoView({
                        behavior: "smooth"
                    });
            }

            renderTasks();
        }

    });

});


// ==========================================
// SAVE SETTINGS
// ==========================================

const saveSettingsBtn =
    document.getElementById("saveSettingsBtn");


saveSettingsBtn?.addEventListener("click", () => {

    const workspaceName =
        document.getElementById("workspaceNameInput").value.trim();

    const defaultPriority =
        document.getElementById("defaultPrioritySelect").value;


    if (!workspaceName) {

        alert("Please enter a workspace name.");

        return;
    }


    // SAVE SETTINGS IN BROWSER

    localStorage.setItem("taskTrackWorkspace", workspaceName);

    localStorage.setItem("taskTrackPriority", defaultPriority);


    // UPDATE DASHBOARD PROFILE

    const workspaceDisplay =
        document.getElementById("workspaceNameDisplay");

    if (workspaceDisplay) {

        workspaceDisplay.textContent = workspaceName;
    }


    // SHOW SUCCESS MESSAGE

    document.getElementById("settingsMessage").textContent =
        "Settings saved successfully!";

});


// ==========================================
// LOAD SAVED SETTINGS
// ==========================================

function loadSettings() {

    const savedWorkspace =
        localStorage.getItem("taskTrackWorkspace");

    const savedPriority =
        localStorage.getItem("taskTrackPriority");


    if (savedWorkspace) {

        document.getElementById("workspaceNameInput").value =
            savedWorkspace;

        document.getElementById("workspaceNameDisplay").textContent =
            savedWorkspace;
    }


    if (savedPriority) {

        document.getElementById("defaultPrioritySelect").value =
            savedPriority;
    }

}

loadSettings();


// ==========================================
// BUTTON EVENTS
// ==========================================

// ADD TASK BUTTON

document.getElementById("addTaskBtn")
    ?.addEventListener("click", openTaskForm);

document.getElementById("addTaskBtnSecondary")
    ?.addEventListener("click", openTaskForm);


// CANCEL BUTTON

cancelTaskBtn?.addEventListener("click", closeTaskForm);


// TASK FORM SUBMISSION

taskForm?.addEventListener("submit", saveTask);


// SEARCH

searchInput?.addEventListener("input", renderTasks);


// PRIORITY FILTER

priorityFilter?.addEventListener("change", renderTasks);


// ==========================================
// INITIALIZE WEBSITE
// ==========================================

loadTasks();
