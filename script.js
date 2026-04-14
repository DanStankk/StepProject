// === НАЛАШТУВАННЯ ДАТ ТА ТИЖНІВ ===

// Знаходимо понеділок поточного тижня відносно сьогоднішньої дати
let currentMonday = getMonday(new Date());

// Функція, яка вираховує дату понеділка для будь-якого тижня
function getMonday(d) {
    d = new Date(d);
    let day = d.getDay(), diff = d.getDate() - day + (day == 0 ? -6 : 1);
    return new Date(d.setDate(diff));
}

// Перетворює складний об'єкт дати у зручний рядок формату "РРРР-ММ-ДД" (напр. 2024-05-20)
function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}


// === ЛОГІКА РОБОТИ ІЗ ЗАМІТКАМИ (TASKS) ===

const TASKS_KEY = "diary_tasks"; // Назва ключа в пам'яті браузера для заміток

// Завантажує список заміток з пам'яті (LocalStorage)
function getTasks() {
    return JSON.parse(localStorage.getItem(TASKS_KEY)) || [];
}

// Зберігає список заміток у пам'ять браузера
function saveTasks(tasks) {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

// Малює (рендерить) список заміток на екрані у вкладці "Замітки"
function renderTasks() {
    const list = document.getElementById("taskList");
    if (!list) return;
    list.innerHTML = ""; // Очищуємо список перед малюванням

    const tasks = getTasks();
    tasks.forEach((task, index) => {
        const li = document.createElement("li");
        // Додаємо стилі прямо в JS для кожного рядка замітки
        li.style.cssText = "display:flex; justify-content:space-between; padding:10px; border-bottom:1px solid #eee; align-items:center;";
        li.innerHTML = `
            <span>${task}</span>
            <button onclick="deleteTask(${index})" style="background:none; border:none; cursor:pointer; font-size:16px;">❌</button>
        `;
        list.appendChild(li);
    });
}

// Видаляє замітку за її номером (індексом) та оновлює список
window.deleteTask = function(index) {
    const tasks = getTasks();
    tasks.splice(index, 1); // Видаляємо 1 елемент
    saveTasks(tasks);       // Зберігаємо оновлений масив
    renderTasks();          // Перемальовуємо список
};


// === МОДАЛЬНЕ ВІКНО (ПИТАННЯ ТАК/НІ) ===

// Функція, яка показує анімоване вікно "Бажаєте додати ДЗ?" і чекає на відповідь користувача
function askUser() {
    return new Promise((resolve) => {
        const modal = document.getElementById("customModal");
        if (!modal) return resolve(false);
        modal.style.display = "flex"; // Показуємо вікно
        setTimeout(() => modal.classList.add("show"), 10); // Запускаємо анімацію появи
        
        const close = (res) => {
            modal.classList.remove("show"); // Анімація зникнення
            setTimeout(() => { modal.style.display = "none"; resolve(res); }, 300);
        };
        
        document.getElementById("modalYes").onclick = () => close(true); // Користувач натиснув "Так"
        document.getElementById("modalNo").onclick = () => close(false); // Користувач натиснув "Ні"
    });
}


// === ГОЛОВНА ЛОГІКА РОЗКЛАДУ ===

// Малює всю сітку щоденника (5 днів, дати, уроки)
function renderSchedule() {
    const grid = document.getElementById("diaryGrid");
    const rangeText = document.getElementById("weekRange");
    if (!grid || !rangeText) return;

    const data = JSON.parse(localStorage.getItem("diary_v4")) || {};
    grid.innerHTML = ""; // Очищуємо сітку
    const daysNames = ["Пн", "Вт", "Ср", "Чт", "Пт"];
    const fullDays = ["Понеділок", "Вівторок", "Середа", "Четвер", "П'ятниця"];
    
    const todayStr = formatDate(new Date()); // Сьогоднішня дата для підсвітки
    let weekEnd = new Date(currentMonday);
    weekEnd.setDate(currentMonday.getDate() + 4);
    
    // Оновлюємо заголовок з діапазоном дат тижня
    rangeText.innerText = `${currentMonday.getDate()} - ${weekEnd.getDate()} ${currentMonday.toLocaleString('uk-UA', {month: 'long'})}`;

    // Цикл по 5-ти дням тижня
    for (let i = 0; i < 5; i++) {
        let date = new Date(currentMonday);
        date.setDate(currentMonday.getDate() + i);
        let dateKey = formatDate(date);
        let dayName = fullDays[i];

        const col = document.createElement("div");
        col.className = "day-column";
        
        // Якщо цей день — сьогодні, додаємо синю рамку та тінь
        const isToday = dateKey === todayStr;
        if (isToday) {
            col.style.border = "2px solid #5d5fef";
            col.style.boxShadow = "0 0 15px rgba(93, 95, 239, 0.2)";
        }

        // Шапка дня (Число, День тижня, Місяць)
        col.innerHTML = `
            <div class="day-header" style="${isToday ? 'background:#5d5fef' : ''}">
                ${isToday ? '🌟 ' : ''}${date.getDate()} ${daysNames[i]}
                <span>${date.toLocaleString('uk-UA', {month: 'short'})}</span>
            </div>
        `;

        // Створюємо 8 клітинок уроків для кожного дня
        for (let n = 1; n <= 8; n++) {
            const lessonKey = `${dayName}-${n}`; // Ключ для постійної назви уроку
            const dateKeyFull = `${dateKey}-${n}`; // Ключ для ДЗ на конкретну дату
            const lessonName = localStorage.getItem(lessonKey) || "—";
            const details = data[dateKeyFull] || { hw: "", time: "" };

            const cell = document.createElement("div");
            cell.className = "lesson-cell";
            cell.innerHTML = `
                <div style="display:flex; justify-content:space-between">
                    <div class="lesson-num">${n} урок</div>
                    <div style="color:#5d5fef; font-weight:bold; font-size:9px;">${details.time || ""}</div>
                </div>
                <div class="lesson-name">${lessonName === "null" || !lessonName ? "—" : lessonName}</div>
                <div class="lesson-hw">${details.hw === "null" || !details.hw ? "" : details.hw}</div>
            `;
            // При кліку на клітинку запускаємо редагування
            cell.onclick = () => editLesson(dateKey, n, dayName, lessonKey);
            col.appendChild(cell);
        }
        grid.appendChild(col);
    }
}

// Функція редагування уроку (Назва, потім питання Так/Ні про ДЗ та час)
async function editLesson(dateKey, num, dayName, lessonKey) {
    const data = JSON.parse(localStorage.getItem("diary_v4")) || {};
    const dateKeyFull = `${dateKey}-${num}`;
    
    let currentName = localStorage.getItem(lessonKey);
    if (currentName === "null" || currentName === null) currentName = "";
    const currentDetails = data[dateKeyFull] || { hw: "", time: "", alertDate: "" };

    // Вікно для назви уроку
    let newName = prompt(`Урок №${num} (${dayName}):`, currentName);
    if (newName === null) return; // Якщо натиснули "Скасувати"
    localStorage.setItem(lessonKey, newName.trim());

    // Питаємо, чи хоче користувач додати ДЗ через наше анімоване вікно
    if (await askUser()) {
        let hw = prompt(`Домашнє завдання на ${dateKey}:`, currentDetails.hw || "");
        let alertDate = prompt(`Дата нагадування (РРРР-ММ-ДД):`, currentDetails.alertDate || dateKey);
        let time = prompt(`Час нагадування (напр. 08:30):`, currentDetails.time || "");

        // Зберігаємо всі деталі в об'єкт
        data[dateKeyFull] = { 
            hw: (hw || "").trim(), 
            time: (time || "").trim(), 
            alertDate: (alertDate || dateKey).trim(), 
            lastNotified: "" 
        };
        localStorage.setItem("diary_v4", JSON.stringify(data));
    }
    renderSchedule(); // Оновлюємо щоденник
}


// === СИСТЕМА НАГАДУВАНЬ ===

// Функція, яка кожні 10 секунд перевіряє, чи не настав час для сповіщення
function checkReminders() {
    const data = JSON.parse(localStorage.getItem("diary_v4")) || {};
    const now = new Date();
    const todayStr = formatDate(now);
    // Отримуємо поточний час у форматі "ГГ:ХХ"
    const currentTime = String(now.getHours()).padStart(2, '0') + ":" + String(now.getMinutes()).padStart(2, '0');

    for (let key in data) {
        const lesson = data[key];
        // Перевірка: чи сьогоднішня дата, чи збігається час і чи ми ще не надсилали сповіщення в цю хвилину
        if (lesson.alertDate === todayStr && lesson.time === currentTime && lesson.lastNotified !== currentTime) {
            
            const msg = `⏰ Пора на урок!\n\nУрок: ${lesson.name || "Урок"}\nДЗ: ${lesson.hw || "немає"}`;
            
            // Якщо дозволено сповіщення в браузері — шлемо системний Push
            if (Notification.permission === "granted") new Notification("📘 Щоденник", { body: msg });
            
            alert(msg); // Також показуємо звичайне вікно на екрані
            
            lesson.lastNotified = currentTime; // Мітка, що сповіщення для цієї хвилини виконано
            data[key] = lesson;
            localStorage.setItem("diary_v4", JSON.stringify(data));
        }
    }
}


// === ІНІЦІАЛІЗАЦІЯ (ЗАПУСК) ПРИ ЗАВАНТАЖЕННІ СТОРІНКИ ===

document.addEventListener("DOMContentLoaded", () => {
    renderSchedule(); // Малюємо розклад
    renderTasks();    // Малюємо замітки

    // Обробка натискання на дзвіночок (дозвіл на сповіщення)
    const notifyBtn = document.getElementById("notifyBtn");
    if (notifyBtn) {
        notifyBtn.onclick = () => {
            Notification.requestPermission().then(p => { if(p === 'granted') alert("✅ Увімкнено!"); });
        };
    }

    // Обробка кнопки "Додати" у вкладці заміток
    const addBtn = document.getElementById("addBtn");
    const taskInput = document.getElementById("taskInput");
    if (addBtn && taskInput) {
        addBtn.onclick = () => {
            const text = taskInput.value.trim();
            if (text) {
                const tasks = getTasks();
                tasks.push(text);
                saveTasks(tasks);
                taskInput.value = "";
                renderTasks();
            }
        };
    }
});

// Запускаємо перевірку часу нагадувань кожні 10 секунд
setInterval(checkReminders, 10000);

// Глобальна функція для перемикання вкладок (Розклад / Замітки)
window.openTab = (e, id) => {
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    if(e) e.currentTarget.classList.add('active');
};

// Глобальна функція для перемикання тижнів стрілочками
window.changeWeek = (d) => { 
    currentMonday.setDate(currentMonday.getDate() + d); 
    renderSchedule(); 
};

// Функція автоматичного видалення дуже старих записів (старших за 14 днів), щоб не переповнювати пам'ять
function clearOldData() {
    const data = JSON.parse(localStorage.getItem("diary_v4")) || {};
    const threshold = new Date();
    threshold.setDate(threshold.getDate() - 14);

    for (let key in data) {
        const datePart = key.substring(0, 10);
        const lessonDate = new Date(datePart);
        if (!isNaN(lessonDate) && lessonDate < threshold) {
            delete data[key]; // Видаляємо старі ДЗ
        }
    }
    localStorage.setItem("diary_v4", JSON.stringify(data));
}
clearOldData(); // Запускаємо очищення при кожному вході
