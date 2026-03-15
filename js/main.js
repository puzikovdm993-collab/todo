import Store from './store.js';
import { openDB, loadState, saveState } from './db.js';
import createApp from './components/App.js';

const root = document.getElementById('app');

// Показываем индикатор загрузки
root.classList.add('loading');
root.textContent = 'Загрузка данных...';

// Асинхронная инициализация
(async () => {
    try {
        // 1. Открываем базу данных
        await openDB();

        // 2. Загружаем сохранённое состояние
        let savedState = await loadState();
        
        // 3. Если данных нет — используем начальное состояние
        const initialState = savedState || {
            todos: [
                { id: 1, text: 'Познакомиться с современной архитектурой JS' },
                { id: 2, text: 'Написать пример на vanilla JS' },
            ]
        };

        const store = new Store(initialState);

        // 4. Подписываемся на изменения и сохраняем в IndexedDB
        store.subscribe(async (state) => {
            try {
                await saveState(state);
            } catch (err) {
                console.error('Ошибка сохранения в IndexedDB:', err);
            }
        });

        // 5. Убираем индикатор загрузки и рендерим приложение
        root.classList.remove('loading');
        root.innerHTML = ''; // очищаем текст
        root.appendChild(createApp(store));
    } catch (err) {
        console.error('Ошибка инициализации:', err);
        root.textContent = 'Не удалось загрузить приложение. Попробуйте позже.';
    }
})();