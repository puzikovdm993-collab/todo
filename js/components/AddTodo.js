import { addTodo } from '../actions.js';

export default function createAddTodo(store) {
    const container = document.createElement('div');
    container.className = 'add-todo-container';

    const form = document.createElement('form');
    form.className = 'add-todo';

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Что нужно сделать?';
    input.setAttribute('aria-label', 'Новая задача');

    const button = document.createElement('button');
    button.type = 'submit';
    button.textContent = 'Добавить';

    const errorEl = document.createElement('div');
    errorEl.className = 'error-message';

    form.appendChild(input);
    form.appendChild(button);
    container.appendChild(form);
    container.appendChild(errorEl);

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value;
        if (!text.trim()) {
            errorEl.textContent = 'Задача не может быть пустой';
            input.focus();
            return;
        }
        if (text.length > 100) {
            errorEl.textContent = 'Слишком длинная задача (макс. 100 символов)';
            input.focus();
            return;
        }
        const success = addTodo(store, text);
        if (success) {
            input.value = '';
            errorEl.textContent = '';
            input.focus();
        }
    });

    input.addEventListener('input', () => {
        errorEl.textContent = '';
    });

    return container;
}