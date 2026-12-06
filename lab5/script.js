class FeedbackData {
    constructor(name, email, message) {
        this.name = name;
        this.email = email;
        this.message = message;
        this.submittedAt = new Date().toLocaleString('ru-RU');
    }

    printToConsole() {
        console.log(
            `=== Новая заявка с сайта ===\n` +
            `Дата отправки: ${this.submittedAt}\n` +
            `Имя: ${this.name}\n` +
            `Email: ${this.email}\n` +
            `Сообщение: ${this.message}\n` +
            `============================`
        );
    }
}


const form = document.getElementById('feedbackForm');

if (form) {
    const nameInput = document.getElementById('userName');
    const emailInput = document.getElementById('userEmail');
    const messageInput = document.getElementById('userMessage');

    const nameError = document.getElementById('userNameError');
    const emailError = document.getElementById('userEmailError');
    const messageError = document.getElementById('userMessageError');

    // Проверка имени
    function validateName() {
        const name = nameInput.value.trim();

        if (name.length === 0) {
            nameError.textContent = 'Введите ваше имя';
            return false;
        }

        if (name.length < 2) {
            nameError.textContent = 'Имя должно содержать минимум 2 символа';
            return false;
        }

        nameError.textContent = '';
        return true;
    }

    // Проверка электронной почты
    function validateEmail() {
        const email = emailInput.value.trim();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (email.length === 0) {
            emailError.textContent = 'Введите электронную почту';
            return false;
        }

        if (!emailPattern.test(email)) {
            emailError.textContent = 'Введите корректный адрес электронной почты';
            return false;
        }

        emailError.textContent = '';
        return true;
    }

    // Проверка сообщения
    function validateMessage() {
        const message = messageInput.value.trim();

        if (message.length === 0) {
            messageError.textContent = 'Введите сообщение';
            return false;
        }

        if (message.length < 5) {
            messageError.textContent = 'Сообщение должно содержать минимум 5 символов';
            return false;
        }

        messageError.textContent = '';
        return true;
    }

    // Проверяем поля непосредственно во время ввода
    nameInput.addEventListener('input', validateName);
    emailInput.addEventListener('input', validateEmail);
    messageInput.addEventListener('input', validateMessage);

    
    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        // Повторно проверяем все поля перед отправкой
        const isNameValid = validateName();
        const isEmailValid = validateEmail();
        const isMessageValid = validateMessage();

        if (!isNameValid || !isEmailValid || !isMessageValid) {
            return;
        }

        // Создаём объект с данными пользователя
        const feedbackEntry = new FeedbackData(
            nameInput.value.trim(),
            emailInput.value.trim(),
            messageInput.value.trim()
        );

        try {
            // Отправляем POST-запрос на сервер
            const response = await fetch('http://127.0.0.1:8000/feedback', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: feedbackEntry.name,
                    email: feedbackEntry.email,
                    message: feedbackEntry.message
                })
            });

            // Проверяем успешность HTTP-запроса
            if (!response.ok) {
                throw new Error('Ошибка отправки данных на сервер');
            }

            // Получаем ответ сервера
            const result = await response.json();

            if (!result.data || !result.data.success) {
                throw new Error('Сервер не подтвердил отправку заявки');
            }

            // Выводим данные заявки в консоль
            feedbackEntry.printToConsole();

            alert(result.data.message);

            // Очищаем форму после успешной отправки
            form.reset();

        } catch (error) {
            console.error('Ошибка отправки формы:', error);
            alert('Не удалось отправить заявку. Попробуйте позже.');
        }
    });

}


// адрес сервера, с которого получаем статистику питания
const FOOD_STATS_URL = 'http://127.0.0.1:8000/food-stats';

// асинхронная загрузка статистики питания
async function loadFoodStats() {
    const tableBody = document.getElementById('foodStatsBody');
    const status = document.getElementById('statsStatus');

    // есть ли таблица на текущей странице
    if (!tableBody) {
        return;
    }

    try {
        // GET-запрос на сервер
        const response = await fetch(FOOD_STATS_URL);

        // успешно ли сервер обработал запрос
        if (!response.ok) {
            throw new Error('Ошибка при получении данных с сервера');
        }

        // ответ сервера в формате JSON
        const result = await response.json();

        // извлекаем массив записей из ответа
        const stats = result.data;

        // сервер вернул массив
        if (!Array.isArray(stats)) {
            throw new Error('Получены некорректные данные');
        }

        // очищаем таблицу перед заполнением
        tableBody.innerHTML = '';

        // перебираем все записи и создаём строки таблицы
        stats.forEach((item) => {
            const row = document.createElement('tr');
            row.className = 'stats-table__row';

            const values = [
                item.period,
                item.dry,
                item.wet,
                item.treats,
                item.total
            ];

            values.forEach((value) => {
                const cell = document.createElement('td');
                cell.className = 'stats-table__cell';
                cell.textContent = value;
                row.appendChild(cell);
            });

            tableBody.appendChild(row);
        });

        if (status) {
            status.textContent = 'Статистика успешно загружена';
        }

    } catch (error) {
        console.error('Ошибка загрузки статистики:', error);

        if (status) {
            status.textContent = 'Не удалось загрузить статистику. Попробуйте позже.';
        }
    }
}

// загружаем статистику при открытии страницы
loadFoodStats();

// повторно загружаем статистику каждые 5 минут
setInterval(loadFoodStats, 5 * 60 * 1000);