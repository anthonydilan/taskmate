const $ = id => document.getElementById(id);
const fields = ["title", "subject", "category", "due", "priority"];

let tasks = [];
try { tasks = JSON.parse(localStorage.getItem("taskmate") || "[]"); } catch {}
let editing = -1;
let filter = "all";

const isOverdue = t => !t.done && new Date(t.due + "T23:59:59") < new Date();

function save() {
    try { localStorage.setItem("taskmate", JSON.stringify(tasks)); } catch {}
    showTasks();
}

function resetForm() {
    editing = -1;
    $("taskForm").reset();
    $("saveBtn").textContent = "Add Task";
}

$("taskForm").onsubmit = e => {
    e.preventDefault();
    const task = { done: editing >= 0 && tasks[editing].done };
    fields.forEach(f => task[f] = $(f).value.trim());
    if (!task.title || !task.subject) return $("title").focus();

    if (editing < 0) tasks.push(task);
    else tasks[editing] = task;
    resetForm();
    save();
};

const titles = { all: "My Tasks", pending: "Pending Tasks", completed: "Completed Tasks", overdue: "Overdue Tasks" };

document.querySelectorAll("aside button").forEach(btn => btn.onclick = () => {
    showTasks(btn.dataset.filter);
    $("tasksSection").scrollIntoView({ behavior: "smooth" });
});

function showTasks(status = filter) {
    filter = status;
    $("listTitle").textContent = titles[filter];
    document.querySelectorAll("aside button")
        .forEach(btn => btn.classList.toggle("active", btn.dataset.filter === filter));
    const query = $("search").value.toLowerCase();
    $("taskList").innerHTML = "";

    tasks.forEach((t, i) => {
        if (filter === "pending" && t.done ||
            filter === "completed" && !t.done ||
            filter === "overdue" && !isOverdue(t) ||
            !(t.title + " " + t.subject).toLowerCase().includes(query)) return;

        const div = document.createElement("div");
        div.className = "task" + (t.done ? " done" : "") + (isOverdue(t) ? " overdue" : "");
        div.innerHTML = `<h3></h3><p></p>
            <button class="complete" onclick="completeTask(${i})">${t.done ? "Undo" : "Complete"}</button>
            <button onclick="editTask(${i})">Edit</button>
            <button class="delete" onclick="deleteTask(${i}, this)">Delete</button>`;
        div.querySelector("h3").textContent = t.title;
        div.querySelector("p").textContent =
            `${t.subject} | ${t.category} | Due: ${t.due} | ${t.priority} priority`;
        $("taskList").appendChild(div);
    });

    if (!$("taskList").children.length) $("taskList").innerHTML = "<p>No tasks found.</p>";

    $("total").textContent = tasks.length;
    $("pending").textContent = tasks.filter(t => !t.done).length;
    $("completed").textContent = tasks.filter(t => t.done).length;
    $("overdue").textContent = tasks.filter(isOverdue).length;
}

function completeTask(i) {
    tasks[i].done = !tasks[i].done;
    save();
}

function deleteTask(i, btn) {
    if (btn.textContent !== "Sure?") return btn.textContent = "Sure?";
    tasks.splice(i, 1);
    resetForm();
    save();
}

function editTask(i) {
    editing = i;
    fields.forEach(f => $(f).value = tasks[i][f]);
    $("saveBtn").textContent = "Update Task";
    $("title").focus();
}

showTasks();
