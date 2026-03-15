import { removeTodo } from '../actions.js';
import './TodoItem.js';

export default function createTodoList(store) {
    const container = document.createElement('div');
    container.className = 'todo-list-container';

    const list = document.createElement('ul');
    list.className = 'todo-list';
    container.appendChild(list);

    const render = () => {
        const { todos } = store.getState();
        const fragment = document.createDocumentFragment();
        todos.forEach(todo => {
            const item = document.createElement('todo-item');
            item.setAttribute('id', todo.id);
            item.setAttribute('text', todo.text);
            fragment.appendChild(item);
        });
        list.innerHTML = '';
        list.appendChild(fragment);
    };

    list.addEventListener('delete-todo', (e) => {
        e.stopPropagation();
        const id = Number(e.detail.id);
        const itemElement = e.target.closest('todo-item');
        if (itemElement) {
            itemElement.style.transition = 'opacity 0.3s, transform 0.3s';
            itemElement.style.opacity = '0';
            itemElement.style.transform = 'translateX(20px)';

            const onTransitionEnd = () => {
                removeTodo(store, id);
                itemElement.removeEventListener('transitionend', onTransitionEnd);
            };
            itemElement.addEventListener('transitionend', onTransitionEnd);

            setTimeout(() => {
                removeTodo(store, id);
            }, 400);
        } else {
            removeTodo(store, id);
        }
    });

    const unsubscribe = store.subscribe(render);
    render();

    return container;
}