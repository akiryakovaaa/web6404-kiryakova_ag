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

// получаем форму
const form = document.getElementById('feedbackForm');

if (form) {
    // обработчик события отправки формы
    form.addEventListener('submit', (event) => {

        // отмена стандартной отправки формы
        event.preventDefault();

        // значения полей формы
        const name = document.getElementById('userName').value.trim();
        const email = document.getElementById('userEmail').value.trim();
        const message = document.getElementById('userMessage').value.trim();

        // все поля заполнены
        if (!name || !email || !message) {
            return;
        }

        // объект класса
        const feedbackEntry = new FeedbackData(name, email, message);

        feedbackEntry.printToConsole();

        // очищаем поля формы
        form.reset();
    });
}