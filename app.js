let config;
let editingId = null;

const taskForm = document.getElementById("task-form");
const taskTitle = document.getElementById("task-title");
const taskDescription = document.getElementById("task-description");
const taskCategory = document.getElementById("task-category");
const taskSubmit = document.getElementById("task-submit");
const taskList = document.getElementById("task-list");
const statusMessage = document.getElementById("status-message");
const cancelEdit = document.getElementById("cancel-edit");

const categoryForm = document.getElementById("category-form");
const categoryName = document.getElementById("category-name");
const categoryList = document.getElementById("category-list");
const categorySubmit = document.getElementById("category-submit");

const filterCategory = document.getElementById("filter-category");
const filterStatus = document.getElementById("filter-status");

function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.className = isError ? "error" : "success";
}

// Supabase REST API
async function apiRequest(endpoint, method = "GET", body = null) {
    const url = `${config.supabaseUrl}/rest/v1/${endpoint}`;

    const options = {
        method: method,
        headers: {
            "apikey": config.supabasePublishableKey,
            "Content-Type": "application/json",
            "Prefer": "return=representation"
        }
    };

    if (body !== null) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
        throw new Error(await response.text());
    }

    const text = await response.text();

    return text ? JSON.parse(text) : null;
}

// Initialize application
async function initialize() {
    try {
        const response = await fetch("./config.json");

        if (!response.ok) {
            throw new Error("Configuration could not be loaded.");
        }

        config = await response.json();

        await loadCategories();
        await loadTasks();

    } catch (error) {
        showStatus("Initialization failed: " + error.message, true);
    }
}

// Load categories
async function loadCategories() {
    const categories = await apiRequest(
        "categories?select=*&order=id.asc"
    );

    const selectedCategory = taskCategory.value;
    const selectedFilter = filterCategory.value;

    categoryList.replaceChildren();
    taskCategory.replaceChildren();
    filterCategory.replaceChildren();

    taskCategory.add(new Option("Select a category", ""));
    filterCategory.add(new Option("All Categories", ""));

    categories.forEach(category => {
        const item = document.createElement("span");

        item.className = "category-item";
        item.textContent = category.name;

        categoryList.appendChild(item);

        taskCategory.add(
            new Option(category.name, category.id)
        );

        filterCategory.add(
            new Option(category.name, category.id)
        );
    });

    taskCategory.value = selectedCategory;
    filterCategory.value = selectedFilter;
}

// Create category
categoryForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = categoryName.value.trim();

    if (!name) {
        showStatus("Category name is required.", true);
        return;
    }

    categorySubmit.disabled = true;

    try {
        await apiRequest("categories", "POST", {
            name: name
        });

        categoryForm.reset();

        await loadCategories();

        showStatus("Category added successfully.");

    } catch (error) {
        showStatus(
            "Could not add category: " + error.message,
            true
        );
    } finally {
        categorySubmit.disabled = false;
    }
});

// Load tasks with category names and filters
async function loadTasks() {
    let endpoint =
        "tasks?select=*,categories(name)&order=id.asc";

    if (filterCategory.value !== "") {
        endpoint +=
            `&category_id=eq.${filterCategory.value}`;
    }

    if (filterStatus.value !== "") {
        endpoint +=
            `&completed=eq.${filterStatus.value}`;
    }

    const tasks = await apiRequest(endpoint);

    taskList.replaceChildren();

    if (tasks.length === 0) {
        taskList.textContent = "No tasks available.";
        return;
    }

    tasks.forEach(task => renderTask(task));
}

// Display task
function renderTask(task) {
    const item = document.createElement("div");

    item.className = task.completed
        ? "task-item completed"
        : "task-item incomplete";

    item.dataset.id = task.id;

    const title = document.createElement("h3");
    title.className = "task-title";
    title.textContent = task.title;

    const description = document.createElement("p");
    description.className = "task-description";
    description.textContent = task.description || "";

    const category = document.createElement("p");
    category.className = "task-category";
    category.textContent =
        "Category: " + (task.categories?.name || "Unknown");

    const status = document.createElement("p");
    status.className = "task-status";
    status.textContent = task.completed
        ? "Completed"
        : "Incomplete";

    const editButton = document.createElement("button");
    editButton.className = "edit-task";
    editButton.textContent = "Edit";
    editButton.onclick = () => editTask(task.id);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-task";
    deleteButton.textContent = "Delete";
    deleteButton.onclick = () => deleteTask(task.id);

    const toggleButton = document.createElement("button");
    toggleButton.className = "toggle-task";

    toggleButton.textContent = task.completed
        ? "Mark Incomplete"
        : "Mark Complete";

    toggleButton.onclick = () =>
        toggleTask(task.id, task.completed);

    item.append(
        title,
        description,
        category,
        status,
        editButton,
        deleteButton,
        toggleButton
    );

    taskList.appendChild(item);
}

// Create or update task
taskForm.addEventListener("submit", async event => {
    event.preventDefault();

    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
    const categoryId = taskCategory.value;

    if (!title || !categoryId) {
        showStatus("Title and category are required.", true);
        return;
    }

    taskSubmit.disabled = true;

    try {
        const taskData = {
            title: title,
            description: description,
            category_id: Number(categoryId)
        };

        if (editingId === null) {
            taskData.completed = false;

            await apiRequest("tasks", "POST", taskData);

            showStatus("Task added successfully.");

        } else {
            await apiRequest(
                `tasks?id=eq.${editingId}`,
                "PATCH",
                taskData
            );

            showStatus("Task updated successfully.");
        }

        resetForm();

        await loadTasks();

    } catch (error) {
        showStatus(
            "Could not save task: " + error.message,
            true
        );

    } finally {
        taskSubmit.disabled = false;
    }
});

// Edit task
async function editTask(id) {
    try {
        const tasks = await apiRequest(
            `tasks?id=eq.${id}&select=*`
        );

        if (tasks.length === 0) {
            throw new Error("Task not found.");
        }

        const task = tasks[0];

        editingId = task.id;

        taskTitle.value = task.title;
        taskDescription.value = task.description || "";
        taskCategory.value = task.category_id;

        taskSubmit.textContent = "Save Changes";
        cancelEdit.hidden = false;

        taskTitle.focus();

        showStatus("Editing task.");

    } catch (error) {
        showStatus(
            "Could not edit task: " + error.message,
            true
        );
    }
}

// Delete task
async function deleteTask(id) {
    try {
        await apiRequest(
            `tasks?id=eq.${id}`,
            "DELETE"
        );

        if (String(editingId) === String(id)) {
            resetForm();
        }

        await loadTasks();

        showStatus("Task deleted successfully.");

    } catch (error) {
        showStatus(
            "Could not delete task: " + error.message,
            true
        );
    }
}

// Change completion status
async function toggleTask(id, completed) {
    try {
        await apiRequest(
            `tasks?id=eq.${id}`,
            "PATCH",
            {
                completed: !completed
            }
        );

        await loadTasks();

        showStatus("Task status updated successfully.");

    } catch (error) {
        showStatus(
            "Could not update status: " + error.message,
            true
        );
    }
}

// Reset task form
function resetForm() {
    editingId = null;

    taskForm.reset();

    taskSubmit.textContent = "Add Task";
    cancelEdit.hidden = true;
}

cancelEdit.addEventListener("click", () => {
    resetForm();
    showStatus("Editing cancelled.");
});

// Apply filters
async function applyFilters() {
    try {
        await loadTasks();
        showStatus("Filters applied.");

    } catch (error) {
        showStatus(
            "Could not filter tasks: " + error.message,
            true
        );
    }
}

filterCategory.addEventListener("change", applyFilters);
filterStatus.addEventListener("change", applyFilters);

// Start application
initialize();