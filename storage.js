// === КЛЮЧІ ===
const STORAGE_KEY = "diary_tasks";
const SCHEDULE_KEY = "diary_schedule";


// === ЗАВДАННЯ ===

// отримати всі задачі
function getTasks() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

// зберегти
function saveTasks(tasks) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// додати задачу
function addTaskToStorage(taskText) {
    const tasks = getTasks();

    tasks.push({
        text: taskText,
        done: false
    });

    saveTasks(tasks);
}

// видалити
function deleteTaskFromStorage(index) {
    const tasks = getTasks();
    tasks.splice(index, 1);
    saveTasks(tasks);
}

// перемикання статусу
function toggleTask(index) {
    const tasks = getTasks();
    tasks[index].done = !tasks[index].done;
    saveTasks(tasks);
}


// === РОЗКЛАД ===

function getSchedule() {
    const data = localStorage.getItem(SCHEDULE_KEY);

    if (!data) {
        return {
            "Понеділок": [],
            "Вівторок": [],
            "Середа": [],
            "Четвер": [],
            "Пʼятниця": []
        };
    }

    return JSON.parse(data);
}

function saveSchedule(schedule) {
    localStorage.setItem(SCHEDULE_KEY, JSON.stringify(schedule));
}

function addLesson(day, lesson) {
    const schedule = getSchedule();
    schedule[day].push(lesson);
    saveSchedule(schedule);
}

function deleteLesson(day, index) {
    const schedule = getSchedule();
    schedule[day].splice(index, 1);
    saveSchedule(schedule);
}