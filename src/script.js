// script.js
// Мой первый большой проект - Менеджер задач + бонусы

let tasks = [];

// Загружаем задачи
function loadTasks() {
    if (localStorage.getItem('tasks')) {
        tasks = JSON.parse(localStorage.getItem('tasks'));
    }
}

// Сохраняем задачи
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Проверяем, просрочена ли задача
function isOverdue(deadline) {
    if (!deadline) return false;
    const today = new Date().toISOString().split('T')[0];
    return deadline < today;
}

// Добавление задачи
function addTask() {
    const text = document.getElementById('taskInput').value.trim();
    if (text === '') {
        alert('Напиши текст задачи!');
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        priority: document.getElementById('priority').value,
        category: document.getElementById('category').value,
        deadline: document.getElementById('deadlineInput').value || null,
        createdAt: new Date().toLocaleDateString('ru-RU')
    };

    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
    document.getElementById('taskInput').value = '';
    document.getElementById('deadlineInput').value = '';
}

// Загрузка из API
async function loadFromAPI() {
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
        const data = await response.json();

        data.forEach(item => {
            if (!tasks.find(t => t.id === item.id)) {
                tasks.unshift({
                    id: item.id,
                    text: item.title,
                    completed: item.completed,
                    priority: "medium",
                    category: "API",
                    deadline: null,
                    createdAt: "из API"
                });
            }
        });

        saveTasks();
        renderTasks();
        alert('Задачи из API загружены!');
    } catch (error) {
        alert('Ошибка при загрузке из API');
    }
}

// Отрисовка задач
function renderTasks() {
    const list = document.getElementById('taskList');
    list.innerHTML = '';

    const searchText = document.getElementById('searchInput').value.toLowerCase().trim();
    const statusFilter = document.getElementById('filterStatus').value;
    const categoryFilter = document.getElementById('filterCategory').value;

    let filtered = tasks.filter(task => {
        // поиск по тексту
        if (searchText && !task.text.toLowerCase().includes(searchText)) return false;

        // фильтр по статусу
        if (statusFilter === 'active' && task.completed) return false;
        if (statusFilter === 'completed' && !task.completed) return false;

        // фильтр по категории
        if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;

        return true;
    });

    filtered.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        if (!task.completed && isOverdue(task.deadline)) {
            li.classList.add('overdue');
        }

        li.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''}>
            <span class="priority ${task.priority}">${task.priority}</span>
            <span class="category">${task.category}</span>
            <span class="task-text">${task.text}</span>
            ${task.deadline ? `<small>До: ${task.deadline}</small>` : ''}
            <div class="actions">
                <button class="edit-btn" data-id="${task.id}">Изменить</button>
                <button class="delete-btn" data-id="${task.id}">Удалить</button>
            </div>
        `;

        // чекбокс
        const checkbox = li.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', () => {
            task.completed = checkbox.checked;
            saveTasks();
            renderTasks();
        });

        list.appendChild(li);
    });

    // Статистика
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active = total - completed;

    document.getElementById('stats').innerHTML = `
        Всего задач: <b>${total}</b> | 
        Активных: <b>${active}</b> | 
        Выполненных: <b>${completed}</b>
    `;
}

// Удаление задачи
function deleteTask(id) {
    if (confirm('Удалить эту задачу?')) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }
}

// Изменение задачи
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const newText = prompt('Новый текст задачи:', task.text);
    if (newText !== null && newText.trim() !== '') {
        task.text = newText.trim();
        saveTasks();
        renderTasks();
    }
}

// Тёмная тема
function initTheme() {
    const toggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme');

    if (savedTheme === 'dark') {
        document.body.classList.add('dark');
        toggle.textContent = '☀️ Светлая тема';
    }

    toggle.addEventListener('click', () => {
        document.body.classList.toggle('dark');
        const isDark = document.body.classList.contains('dark');
        toggle.textContent = isDark ? '☀️ Светлая тема' : '🌙 Тёмная тема';
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
}

// Запуск всего
function start() {
    loadTasks();
    renderTasks();
    initTheme();

    document.getElementById('addBtn').addEventListener('click', addTask);
    document.getElementById('loadApiBtn').addEventListener('click', loadFromAPI);

    // live search
    document.getElementById('searchInput').addEventListener('input', renderTasks);

    // фильтры
    document.getElementById('filterStatus').addEventListener('change', renderTasks);
    document.getElementById('filterCategory').addEventListener('change', renderTasks);

    // удалить выполненные
    document.getElementById('clearCompleted').addEventListener('click', () => {
        if (confirm('Удалить все выполненные задачи?')) {
            tasks = tasks.filter(t => !t.completed);
            saveTasks();
            renderTasks();
        }
    });

    // клики по кнопкам в задачах
    document.getElementById('taskList').addEventListener('click', function(e) {
        const id = Number(e.target.getAttribute('data-id'));
        if (!id) return;

        if (e.target.classList.contains('delete-btn')) deleteTask(id);
        if (e.target.classList.contains('edit-btn')) editTask(id);
    });
}

start();