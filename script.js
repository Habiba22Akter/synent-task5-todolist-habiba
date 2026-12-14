
/* =====================================
   1. SELECT HTML ELEMENTS
===================================== */

const taskForm = document.getElementById("taskForm");

const taskInput = document.getElementById("taskInput");

const taskList = document.getElementById("taskList");

const totalCount = document.getElementById("totalCount");

const activeCount = document.getElementById("activeCount");

const completedCount = document.getElementById("completedCount");

const taskSummary = document.getElementById("taskSummary");

const inputMessage = document.getElementById("inputMessage");

const emptyState = document.getElementById("emptyState");

const emptyTitle = document.getElementById("emptyTitle");

const emptyDescription = document.getElementById("emptyDescription");

const clearCompletedButton = document.getElementById("clearCompleted");

const clearAllButton = document.getElementById("clearAll");

const filterButtons = document.querySelectorAll(".filter-button");

const progressBar = document.getElementById("progressBar");

const progressText = document.getElementById("progressText");


/* =====================================
   2. APPLICATION DATA
===================================== */

// Load saved tasks from localStorage.

function loadTasks() {

    try {

        const savedTasks = localStorage.getItem("taskflow-tasks");

        if (!savedTasks) {
            return [];
        }

        const parsedTasks = JSON.parse(savedTasks);

        // Make sure saved data is an array.

        if (!Array.isArray(parsedTasks)) {
            return [];
        }

        return parsedTasks.filter(function (task) {

            return (
                task &&
                typeof task.id === "string" &&
                typeof task.text === "string" &&
                typeof task.completed === "boolean"
            );

        });

    } catch (error) {

        console.error("Could not load saved tasks:", error);

        return [];

    }

}


let tasks = loadTasks();

let currentFilter = "all";


/* =====================================
   3. SAVE TASKS
===================================== */

function saveTasks() {

    try {

        localStorage.setItem(
            "taskflow-tasks",
            JSON.stringify(tasks)
        );

    } catch (error) {

        console.error("Could not save tasks:", error);

        showMessage("Unable to save tasks in this browser.");

    }

}


/* =====================================
   4. SHOW INPUT MESSAGE
===================================== */

function showMessage(message, isError = true) {

    inputMessage.textContent = message;

    inputMessage.style.color = isError
        ? "#e45b68"
        : "#21a77a";

}


/* =====================================
   5. ADD NEW TASK
===================================== */

taskForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const taskText = taskInput.value.trim();


    // Validate empty input.

    if (taskText === "") {

        showMessage("Please enter a task.");

        taskInput.focus();

        return;

    }


    // Prevent excessively long tasks.

    if (taskText.length > 100) {

        showMessage("Task cannot exceed 100 characters.");

        return;

    }


    // Create a new task object.

    const newTask = {

        id: createTaskId(),

        text: taskText,

        completed: false,

        createdAt: new Date().toISOString()

    };


    // Add task to the beginning of the array.

    tasks.unshift(newTask);


    // Save and update UI.

    saveTasks();

    renderTasks();


    // Reset input field.

    taskInput.value = "";

    taskInput.focus();

    showMessage("Task added successfully!", false);

});


/* =====================================
   6. CREATE UNIQUE TASK ID
===================================== */

function createTaskId() {

    if (
        window.crypto &&
        typeof window.crypto.randomUUID === "function"
    ) {

        return window.crypto.randomUUID();

    }

    return (
        Date.now().toString(36) +
        Math.random().toString(36).slice(2)
    );

}


/* =====================================
   7. FORMAT TASK DATE
===================================== */

function formatDate(dateString) {

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleString([], {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });

}


/* =====================================
   8. RENDER ALL TASKS
===================================== */

function renderTasks() {

    // Clear old task elements.

    taskList.replaceChildren();


    // Get tasks according to selected filter.

    let filteredTasks = tasks;


    if (currentFilter === "active") {

        filteredTasks = tasks.filter(function (task) {

            return !task.completed;

        });

    }


    if (currentFilter === "completed") {

        filteredTasks = tasks.filter(function (task) {

            return task.completed;

        });

    }


    // Create and display each task.

    filteredTasks.forEach(function (task) {

        const taskElement = createTaskElement(task);

        taskList.appendChild(taskElement);

    });


    // Update all other UI elements.

    updateStatistics();

    updateProgress();

    updateEmptyState();

}


/* =====================================
   9. CREATE A SINGLE TASK ELEMENT
===================================== */

function createTaskElement(task) {

    const li = document.createElement("li");

    li.className = "task-item";

    li.dataset.id = task.id;


    if (task.completed) {

        li.classList.add("completed");

    }


    // Checkbox

    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";

    checkbox.className = "task-checkbox";

    checkbox.checked = task.completed;

    checkbox.setAttribute(
        "aria-label",
        "Mark task as completed"
    );


    // Task Content

    const content = document.createElement("div");

    content.className = "task-content";


    const taskText = document.createElement("span");

    taskText.className = "task-text";

    taskText.textContent = task.text;


    const taskDate = document.createElement("small");

    taskDate.className = "task-date";

    taskDate.textContent = "Added: " + formatDate(task.createdAt);


    content.appendChild(taskText);

    content.appendChild(taskDate);


    // Action Buttons Container

    const actions = document.createElement("div");

    actions.className = "task-actions";


    // Edit Button

    const editButton = document.createElement("button");

    editButton.type = "button";

    editButton.className = "action-button edit-button";

    editButton.textContent = "✎";

    editButton.setAttribute("aria-label", "Edit task");


    // Delete Button

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";

    deleteButton.className = "action-button delete-button";

    deleteButton.textContent = "×";

    deleteButton.setAttribute("aria-label", "Delete task");


    // Append buttons.

    actions.appendChild(editButton);

    actions.appendChild(deleteButton);


    // Append everything to the task item.

    li.appendChild(checkbox);

    li.appendChild(content);

    li.appendChild(actions);


    return li;

}


/* =====================================
   10. COMPLETE / UNCOMPLETE TASK
===================================== */

taskList.addEventListener("change", function (event) {

    if (!event.target.classList.contains("task-checkbox")) {
        return;
    }

    const taskElement = event.target.closest(".task-item");

    const taskId = taskElement.dataset.id;


    tasks = tasks.map(function (task) {

        if (task.id === taskId) {

            return {
                ...task,
                completed: event.target.checked
            };

        }

        return task;

    });


    saveTasks();

    renderTasks();

});


/* =====================================
   11. EDIT TASK
===================================== */

taskList.addEventListener("click", function (event) {

    const editButton = event.target.closest(".edit-button");

    if (!editButton) {
        return;
    }


    const taskElement = editButton.closest(".task-item");

    const taskId = taskElement.dataset.id;


    const task = tasks.find(function (item) {

        return item.id === taskId;

    });


    if (!task) {
        return;
    }


    // Ask the user for updated task text.

    const updatedText = prompt(
        "Edit your task:",
        task.text
    );


    // Cancel button was pressed.

    if (updatedText === null) {
        return;
    }


    const trimmedText = updatedText.trim();


    if (trimmedText === "") {

        alert("Task cannot be empty.");

        return;

    }


    if (trimmedText.length > 100) {

        alert("Task cannot exceed 100 characters.");

        return;

    }


    // Update the selected task.

    tasks = tasks.map(function (item) {

        if (item.id === taskId) {

            return {
                ...item,
                text: trimmedText
            };

        }

        return item;

    });


    saveTasks();

    renderTasks();

    showMessage("Task updated successfully!", false);

});


/* =====================================
   12. DELETE TASK
===================================== */

taskList.addEventListener("click", function (event) {

    const deleteButton = event.target.closest(".delete-button");

    if (!deleteButton) {
        return;
    }


    const taskElement = deleteButton.closest(".task-item");

    const taskId = taskElement.dataset.id;


    const confirmed = confirm(
        "Are you sure you want to delete this task?"
    );


    if (!confirmed) {
        return;
    }


    // Remove the selected task.

    tasks = tasks.filter(function (task) {

        return task.id !== taskId;

    });


    saveTasks();

    renderTasks();

    showMessage("Task deleted successfully!", false);

});


/* =====================================
   13. FILTER TASKS
===================================== */

filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        currentFilter = button.dataset.filter;


        // Update selected filter button.

        filterButtons.forEach(function (filterButton) {

            filterButton.classList.remove("active");

        });


        button.classList.add("active");


        // Render filtered tasks.

        renderTasks();

    });

});


/* =====================================
   14. UPDATE STATISTICS
===================================== */

function updateStatistics() {

    const total = tasks.length;


    const completed = tasks.filter(function (task) {

        return task.completed;

    }).length;


    const active = total - completed;


    totalCount.textContent = total;

    activeCount.textContent = active;

    completedCount.textContent = completed;


    if (total === 0) {

        taskSummary.textContent = "You have no tasks yet.";

    } else {

        taskSummary.textContent =
            `You have ${active} pending task(s).`;

    }

}


/* =====================================
   15. UPDATE PROGRESS BAR
===================================== */

function updateProgress() {

    const total = tasks.length;


    const completed = tasks.filter(function (task) {

        return task.completed;

    }).length;


    let percentage = 0;


    if (total > 0) {

        percentage = Math.round(
            (completed / total) * 100
        );

    }


    progressBar.style.width = percentage + "%";

    progressText.textContent = percentage + "%";

}


/* =====================================
   16. EMPTY STATE
===================================== */

function updateEmptyState() {

    const noVisibleTasks = taskList.children.length === 0;


    if (noVisibleTasks) {

        emptyState.classList.add("show");

        if (tasks.length === 0) {

            emptyTitle.textContent = "No tasks yet!";

            emptyDescription.textContent =
                "Add your first task and start organizing your day.";

        } else if (currentFilter === "active") {

            emptyTitle.textContent = "No pending tasks!";

            emptyDescription.textContent =
                "Great job! You have completed all your tasks.";

        } else if (currentFilter === "completed") {

            emptyTitle.textContent = "No completed tasks!";

            emptyDescription.textContent =
                "Complete a task to see it here.";

        }

    } else {

        emptyState.classList.remove("show");

    }

}


/* =====================================
   17. CLEAR COMPLETED TASKS
===================================== */

clearCompletedButton.addEventListener("click", function () {

    const completedTasks = tasks.filter(function (task) {

        return task.completed;

    });


    if (completedTasks.length === 0) {

        showMessage("There are no completed tasks to clear.");

        return;

    }


    const confirmed = confirm(
        "Delete all completed tasks?"
    );


    if (!confirmed) {
        return;
    }


    tasks = tasks.filter(function (task) {

        return !task.completed;

    });


    saveTasks();

    renderTasks();

    showMessage("Completed tasks cleared!", false);

});


/* =====================================
   18. CLEAR ALL TASKS
===================================== */

clearAllButton.addEventListener("click", function () {

    if (tasks.length === 0) {

        showMessage("There are no tasks to clear.");

        return;

    }


    const confirmed = confirm(
        "Are you sure you want to delete ALL tasks?"
    );


    if (!confirmed) {
        return;
    }


    tasks = [];

    saveTasks();

    renderTasks();

    showMessage("All tasks deleted successfully!", false);

});


/* =====================================
   19. INITIALIZE APPLICATION
===================================== */

// Display previously saved tasks when
// the application starts.

renderTasks();

console.log(
    "TaskFlow To-Do App Initialized Successfully!"
);
