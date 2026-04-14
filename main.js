// чекаємо поки сторінка повністю загрузиться
document.addEventListener("DOMContentLoaded", () => {

// === ПЕРЕМИКАННЯ ЧЕКБОКСА ===
window.toggleTaskUI = function(index) {
    toggleTask(index);   // міняємо статус
    renderTasks();       // оновлюємо список
}

    // === отримуємо елементи ===
    const input = document.getElementById("taskInput");
    const btn = document.getElementById("addBtn");

    const daySelect = document.getElementById("daySelect");
    const lessonInput = document.getElementById("lessonInput");
    const addLessonBtn = document.getElementById("addLessonBtn");

    // === ДОДАТИ ЗАВДАННЯ ===
    function addTask() {
        console.log("Клік по додати задачу"); // перевірка

        if (!input.value.trim()) return;

        addTaskToStorage(input.value);
        input.value = "";
        renderTasks();
    }

    // === ВИДАЛИТИ ЗАВДАННЯ ===
    window.deleteTask = function(index) {
        deleteTaskFromStorage(index);
        renderTasks();
    }

    // === ДОДАТИ УРОК ===
    function handleAddLesson() {
        console.log("Клік по додати урок"); // перевірка

        const day = daySelect.value;
        const lesson = lessonInput.value;

        if (!lesson.trim()) return;

        addLesson(day, lesson);
        lessonInput.value = "";
        renderSchedule();
    }

    // === ВИДАЛИТИ УРОК ===
    window.deleteLessonUI = function(day, index) {
        deleteLesson(day, index);
        renderSchedule();
    }

    // === ПОДІЇ ===
    btn.addEventListener("click", addTask);
    addLessonBtn.addEventListener("click", handleAddLesson);

    // === перший рендер ===
    renderTasks();
    renderSchedule();
});