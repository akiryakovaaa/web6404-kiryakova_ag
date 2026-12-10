// класс для хранения и обработки данных заявки с формы обратной связи
class FeedbackData {
    constructor(name, email, message) {
        this.name = name;
        this.email = email;
        this.message = message;
        this.submittedAt = new Date().toLocaleString('ru-RU');
    }

    // метод для вывода информации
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

// получаем HTML-форму id
const form = document.getElementById('feedbackForm');

if (form) {
    const nameInput = document.getElementById('userName');
    const emailInput = document.getElementById('userEmail');
    const messageInput = document.getElementById('userMessage');

    // ошибки валидации
    const nameError = document.getElementById('userNameError');
    const emailError = document.getElementById('userEmailError');
    const messageError = document.getElementById('userMessageError');


    function validateName() {
        const name = nameInput.value.trim();

        if (name.length === 0) {
            nameError.textContent = 'Введите ваше имя';
            return false;
        }

        // минимум 2 символа
        if (name.length < 2) {
            nameError.textContent = 'Имя должно содержать минимум 2 символа';
            return false;
        }

        // очищаем сообщение об ошибке
        nameError.textContent = '';
        return true;
    }

    function validateEmail() {
        const email = emailInput.value.trim();

        // базовый формат электронной почты
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (email.length === 0) {
            emailError.textContent = 'Введите электронную почту';
            return false;
        }

        // по шаблону
        if (!emailPattern.test(email)) {
            emailError.textContent = 'Введите корректный адрес электронной почты';
            return false;
        }

        emailError.textContent = '';
        return true;
    }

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

    // обработчики события input для проверки полей во время ввода
    nameInput.addEventListener('input', validateName);
    emailInput.addEventListener('input', validateEmail);
    messageInput.addEventListener('input', validateMessage);


    // обработчик события отправки формы
    form.addEventListener('submit', async (event) => {
        // отмена стандартной отправки формы
        event.preventDefault();

        // проверяем все поля перед отправкой
        const isNameValid = validateName();
        const isEmailValid = validateEmail();
        const isMessageValid = validateMessage();

        if (!isNameValid || !isEmailValid || !isMessageValid) {
            return;
        }

        // в объект класса передаем данные из полей
        const feedbackEntry = new FeedbackData(
            nameInput.value.trim(),
            emailInput.value.trim(),
            messageInput.value.trim()
        );

        try {
            // POST-запрос
            const response = await fetch('http://127.0.0.1:8000/feedback', {
                method: 'POST',

                // формат JSON
                headers: {
                    'Content-Type': 'application/json'
                },

                // данные объекта в JSON-строку для отправки на сервер
                body: JSON.stringify({
                    name: feedbackEntry.name,
                    email: feedbackEntry.email,
                    message: feedbackEntry.message
                })
            });

            if (!response.ok) {
                throw new Error('Ошибка отправки данных на сервер');
            }

            // преобразуем ответ сервера из JSON в JavaScript-объект
            const result = await response.json();

            // подтвердил ли сервер успешное сохранение заявки
            if (!result.data || !result.data.success) {
                throw new Error('Сервер не подтвердил отправку заявки');
            }

            // выводим данные заявки в консоль
            feedbackEntry.printToConsole();

            // показываем пользователю сообщение
            alert(result.data.message);

            // очищаем все поля формы после успешной отправки
            form.reset();

        } 
        catch (error) {
            console.error('Ошибка отправки формы:', error);
            alert('Не удалось отправить заявку. Попробуйте позже.');
        }
    });
}

// Сохраняем адрес сервера, с которого получаем статистику питания
const FOOD_STATS_URL = 'http://127.0.0.1:8000/food-stats';


// получение статистики с сервера и отображения её в таблице
async function loadFoodStats() {

    // Получаем тело таблицы, в которое будут добавляться строки со статистикой
    const tableBody = document.getElementById('foodStatsBody');

    // Получаем элемент для отображения статуса загрузки
    const status = document.getElementById('statsStatus');

    // Проверяем, существует ли таблица на текущей странице
    // Если таблицы нет, прекращаем выполнение функции
    if (!tableBody) {
        return;
    }

    // Начинаем обработку возможных ошибок при загрузке статистики
    try {

        // Отправляем GET-запрос на сервер для получения статистики
        const response = await fetch(FOOD_STATS_URL);

        // Проверяем, успешно ли сервер обработал запрос
        if (!response.ok) {
            throw new Error('Ошибка при получении данных с сервера');
        }

        // Получаем ответ сервера и преобразуем JSON в JavaScript-объект
        const result = await response.json();

        // Извлекаем массив записей со статистикой из объекта ответа
        const stats = result.data;

        // Проверяем, что полученные данные действительно являются массивом
        if (!Array.isArray(stats)) {
            throw new Error('Получены некорректные данные');
        }

        // Очищаем содержимое таблицы перед добавлением новых данных
        tableBody.innerHTML = '';

        // Перебираем все записи массива статистики
        // Для каждой записи создаём отдельную строку таблицы
        stats.forEach((item) => {

            // Создаём HTML-элемент строки таблицы <tr>
            const row = document.createElement('tr');

            // Добавляем строке CSS-класс для оформления по БЭМ
            row.className = 'stats-table__row';

            // Собираем значения текущей записи в массив
            const values = [
                item.period, // Период
                item.dry,    // Количество сухого корма
                item.wet,    // Количество влажного корма
                item.treats, // Количество лакомств
                item.total   // Общее количество
            ];

            // Перебираем значения и создаём для каждого отдельную ячейку таблицы
            values.forEach((value) => {

                // Создаём HTML-элемент ячейки таблицы <td>
                const cell = document.createElement('td');

                // Добавляем ячейке CSS-класс для оформления
                cell.className = 'stats-table__cell';

                // Записываем значение в ячейку как обычный текст
                cell.textContent = value;

                // Добавляем созданную ячейку в текущую строку таблицы
                row.appendChild(cell);
            });

            // Добавляем готовую строку в тело таблицы
            tableBody.appendChild(row);
        });

        // Проверяем, существует ли элемент для отображения статуса
        if (status) {

            // Выводим сообщение об успешной загрузке статистики
            status.textContent = 'Статистика успешно загружена';
        }

    } catch (error) {

        // Выводим информацию об ошибке загрузки в консоль
        console.error('Ошибка загрузки статистики:', error);

        // Проверяем, существует ли элемент для отображения статуса
        if (status) {

            // Показываем пользователю сообщение о неудачной загрузке
            status.textContent = 'Не удалось загрузить статистику. Попробуйте позже.';
        }
    }
}


// Вызываем функцию при открытии страницы, чтобы сразу загрузить статистику
loadFoodStats();


// Настраиваем автоматическое обновление статистики каждые 5 минут
// 5 минут переводим в миллисекунды: 5 * 60 * 1000 = 300 000 мс
setInterval(loadFoodStats, 5 * 60 * 1000);