import createAddTodo from './AddTodo.js';
import createTodoList from './TodoList.js';

export default function createApp(store) {
    const app = document.createElement('div');
    app.className = 'app-container';

    const title = document.createElement('h1');
    title.textContent = '📋 Список задач';

    app.appendChild(title);
    app.appendChild(createAddTodo(store));
    app.appendChild(createTodoList(store));

    return app;
}