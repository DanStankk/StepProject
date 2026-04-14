window.openTab = function(event, tabId) {
    // 1. Знаходимо всі блоки з контентом (і розклад, і замітки) і ховаємо їх
    const contents = document.querySelectorAll('.tab-content');
    contents.forEach(content => {
        content.classList.remove('active'); // Видаляємо клас, який робить блок видимим
    });

    // 2. Прибираємо активний стиль (наприклад, синій колір) у всіх кнопок вкладок
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => {
        btn.classList.remove('active');
    });

    // 3. Показуємо саме ту вкладку, на яку ми натиснули (за її унікальним ID)
    document.getElementById(tabId).classList.add('active');
    
    // 4. Робимо кнопку, на яку натиснули, "активною", щоб користувач бачив, де він зараз
    event.currentTarget.classList.add('active');
}

// === DOM ЕЛЕМЕНТИ ===
// Створюємо змінні для швидкого доступу до списку завдань та блоку розкладу
const list = document.getElementById("taskList"); // Сюди будуть додаватися замітки
const scheduleDiv = document.getElementById("schedule"); // Сюди буде малюватися сітка уроків

// === ВІДОБРАЖЕННЯ ЗАВДАНЬ ===
function renderTasks() {
    list.innerHTML = ""; // Очищуємо список перед малюванням, щоб замітки не дублювалися

    const tasks = getTasks(); // Отримуємо масив усіх заміток із пам'яті (LocalStorage)

    tasks.forEach((task, index) => {
        const li = document.createElement("li"); // Створюємо новий елемент списку <li>

        // Перевіряємо: якщо замітка позначена як "виконана" — перекреслюємо її
        const style = task.done 
            ? "text-decoration: line-through; color: gray;" 
            : "";

        // Формуємо нутрощі рядка: чекбокс + текст замітки + кнопка видалення (хрестик)
        li.innerHTML = `
            <span style="${style}">
                <input type="checkbox" 
                    ${task.done ? "checked" : ""} 
                    onclick="toggleTaskUI(${index})"> 
                ${task.text}
            </span>
            <button onclick="deleteTask(${index})">❌</button>
        `;

        list.appendChild(li); // Додаємо готовий рядок у наш список <ul> на сторінці
    });
}

// === ВІДОБРАЖЕННЯ РОЗКЛАДУ ===
function renderSchedule() {
    scheduleDiv.innerHTML = ""; // Очищуємо блок розкладу перед новим малюванням

    const schedule = getSchedule(); // Отримуємо об'єкт із розкладом із пам'яті

    // Проходимо циклом по кожному дню тижня (Понеділок, Вівторок і т.д.)
    for (let day in schedule) {
        const dayBlock = document.createElement("div"); // Створюємо окремий блок для одного дня

        const title = document.createElement("h3"); // Створюємо заголовок з назвою дня
        title.textContent = day;
        dayBlock.appendChild(title);

        // Для кожного дня проходимо по списку його уроків
        schedule[day].forEach((lesson, index) => {
            const p = document.createElement("p"); // Створюємо абзац для кожного конкретного уроку

            // Пишемо номер уроку, назву та додаємо кнопку для видалення цього уроку
            p.innerHTML = `
                ${index + 1}. ${lesson} 
                <button onclick="deleteLessonUI('${day}', ${index})">❌</button>
            `;

            dayBlock.appendChild(p); // Додаємо урок у блок дня
        });

        scheduleDiv.appendChild(dayBlock); // Додаємо весь день (із заголовком і уроками) у загальну сітку
    }
}
