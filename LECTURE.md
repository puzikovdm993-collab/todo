# Лекция: Современная архитектура Vanilla JS приложения на примере Todo App

## Введение

Перед нами классическое приложение списка задач (Todo App), реализованное на **чистом JavaScript (Vanilla JS)** без использования фреймворков вроде React, Vue или Angular. Однако, несмотря на отсутствие фреймворков, приложение использует современные архитектурные паттерны, которые обычно ассоциируются с реактивными фреймворками.

Это отличный пример того, как понимать фундаментальные принципы современной frontend-разработки, не полагаясь на магические абстракции фреймворков.

---

## 1. Архитектурные паттерны приложения

### 1.1. Паттерн Store (Хранилище состояния)

**Файл:** `js/store.js`

```javascript
class Store {
    constructor(initialState = {}) {
        this.state = initialState;
        this.listeners = [];
    }
    
    getState() {
        return { ...this.state };
    }

    setState(newState) {
        this.state = { ...this.state, ...newState };
        this.notify();
    }

    subscribe(listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    notify() {
        this.listeners.forEach(listener => listener(this.getState()));
    }
}
```

#### Ключевые концепции:

**а) Единый источник истины (Single Source of Truth)**
- Всё состояние приложения хранится в одном объекте `this.state`
- Это упрощает отладку, тестирование и понимание потока данных
- Аналогично Redux Store или Vuex Store

**б) Иммутабельность (Immutability)**
- `getState()` возвращает копию состояния: `{ ...this.state }`
- `setState()` создаёт новый объект состояния через spread-оператор
- Это предотвращает случайные мутации и делает изменения предсказуемыми

**в) Система подписок (Observer Pattern)**
- Компоненты могут подписываться на изменения через `subscribe()`
- При изменении состояния все подписчики уведомляются через `notify()`
- Возвращается функция отписки для очистки ресурсов

**г) Однонаправленный поток данных (Unidirectional Data Flow)**
```
Действие → Store.setState() → notify() → Подписчики (UI обновляется)
```

Этот паттерн идентичен тому, что используется в Redux, но реализован всего за 25 строк кода!

---

### 1.2. Паттерн Actions (Действия)

**Файл:** `js/actions.js`

```javascript
export const addTodo = (store, text) => {
    if (!text.trim()) return false;
    const newTodo = {
        id: Date.now(),
        text: text.trim(),
    };
    const todos = [...store.getState().todos, newTodo];
    store.setState({ todos });
    return true;
};

export const removeTodo = (store, id) => {
    const todos = store.getState().todos.filter(todo => todo.id !== id);
    store.setState({ todos });
};
```

#### Принципы:

**а) Инкапсуляция бизнес-логики**
- Actions содержат всю логику изменения состояния
- Компоненты не знают, как именно изменяется состояние
- Легко тестировать независимо от UI

**б) Валидация данных**
- `addTodo` проверяет, что текст не пустой
- Возвращает булево значение для обработки успеха/ошибки

**в) Чистые операции**
- Каждая action выполняет одну атомарную операцию
- Используют иммутабельные операции (`filter`, spread)

---

### 1.3. Компонентная архитектура

Приложение разделено на независимые компоненты:

```
js/components/
├── App.js          # Корневой компонент
├── AddTodo.js      # Форма добавления задачи
├── TodoList.js     # Список задач
└── TodoItem.js     # Отдельная задача (Web Component)
```

#### Преимущества:

- **Разделение ответственности**: каждый компонент решает одну задачу
- **Переиспользуемость**: компоненты можно использовать в других проектах
- **Тестируемость**: каждый компонент можно тестировать изолированно

---

## 2. Web Components: Нативная компонентная модель

**Файл:** `js/components/TodoItem.js`

```javascript
class TodoItem extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }
    
    static get observedAttributes() {
        return ['text'];
    }
    
    attributeChangedCallback(name, oldValue, newValue) {
        if (name === 'text') this.render();
    }
    
    connectedCallback() {
        this.render();
        this.shadowRoot.querySelector('.delete-btn').addEventListener('click', () => {
            this.dispatchEvent(new CustomEvent('delete-todo', {
                detail: { id: this.getAttribute('id') },
                bubbles: true,
                composed: true
            }));
        });
    }
    
    render() {
        const text = this.getAttribute('text') || '';
        this.shadowRoot.innerHTML = `...`;
    }
}

customElements.define('todo-item', TodoItem);
```

### 2.1. Shadow DOM: Инкапсуляция стилей

**Что это:** Shadow DOM создаёт изолированную область DOM со своими стилями.

**Преимущества:**
- Стили компонента не влияют на глобальные стили
- Глобальные стили не ломают компонент
- Полная инкапсуляция, как в React/Vue компонентах

```javascript
this.shadowRoot.innerHTML = `
    <style>
        /* Эти стили применяются ТОЛЬКО внутри компонента */
        li { display: flex; ... }
        button:hover { background: #ff4444; }
    </style>
    <li>...</li>
`;
```

### 2.2. Lifecycle Hooks: Жизненный цикл компонента

| Хук | Когда вызывается | Назначение |
|-----|------------------|------------|
| `constructor()` | При создании экземпляра | Инициализация, Shadow DOM |
| `connectedCallback()` | При добавлении в DOM | Навешивание событий, первый рендер |
| `attributeChangedCallback()` | При изменении атрибута | Реактивное обновление |

**`observedAttributes`** — статический геттер, который указывает, какие атрибуты отслеживать:
```javascript
static get observedAttributes() {
    return ['text']; // Только изменение text вызовет attributeChangedCallback
}
```

### 2.3. Custom Events: Коммуникация между компонентами

Компонент не вызывает действия напрямую — он отправляет событие:

```javascript
this.dispatchEvent(new CustomEvent('delete-todo', {
    detail: { id: this.getAttribute('id') },
    bubbles: true,      // Событие всплывает вверх по DOM
    composed: true      // Событие проходит через Shadow DOM границы
}));
```

**Почему это важно:**
- Компонент не зависит от Store или actions
- Родительский компонент решает, как обрабатывать событие
- Следование принципу **Inversion of Control**

---

## 3. Работа с IndexedDB: Постоянное хранение данных

**Файл:** `js/db.js`

### 3.1. Обёртка над Promise для IndexedDB

IndexedDB использует event-based API, что неудобно для async/await:

```javascript
export const openDB = () => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
            db = request.result;
            resolve(db);
        };
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        };
    });
};
```

### 3.2. Key-Value хранилище для состояния

```javascript
// Сохранение
export const saveState = (state) => {
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put(state, 'appState'); // Ключ 'appState'
        // ...
    });
};

// Загрузка
export const loadState = () => {
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const request = store.get('appState');
        request.onsuccess = () => resolve(request.result || null);
        // ...
    });
};
```

**Преимущества IndexedDB перед localStorage:**
- Асинхронный API (не блокирует UI)
- Поддержка больших объёмов данных
- Типизированные данные (не только строки)
- Индексация и запросы

---

## 4. Точка входа и инициализация приложения

**Файл:** `js/main.js`

```javascript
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
                console.error('Ошибка сохранения:', err);
            }
        });

        // 5. Убираем индикатор загрузки и рендерим приложение
        root.classList.remove('loading');
        root.appendChild(createApp(store));
    } catch (err) {
        console.error('Ошибка инициализации:', err);
        root.textContent = 'Не удалось загрузить приложение.';
    }
})();
```

### 4.1. Асинхронная инициализация

Использование **IIFE (Immediately Invoked Function Expression)** с async/await:
```javascript
(async () => { ... })();
```

Это позволяет использовать `await` на верхнем уровне до загрузки модуля.

### 4.2. Обработка ошибок

- Try-catch блок ловит любые ошибки инициализации
- Пользователь видит понятное сообщение вместо белого экрана
- Ошибки логгируются в консоль для отладки

### 4.3. Loading State

```css
#app.loading {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 200px;
    color: #999;
}
```

Показывается пока данные загружаются из IndexedDB.

---

## 5. Реактивное обновление UI

### 5.1. Механизм подписки в TodoList

**Файл:** `js/components/TodoList.js`

```javascript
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

const unsubscribe = store.subscribe(render);
render(); // Первичный рендер
```

**Как это работает:**
1. При создании компонента вызывается `render()` для первичного отображения
2. Компонент подписывается на изменения Store
3. При любом изменении Store вызывает `render()`, который пересоздаёт весь список

### 5.2. DocumentFragment: Оптимизация рендеринга

```javascript
const fragment = document.createDocumentFragment();
todos.forEach(todo => {
    const item = document.createElement('todo-item');
    // ...
    fragment.appendChild(item);
});
list.appendChild(fragment);
```

**Зачем:** 
- Все элементы добавляются в памяти (fragment)
- Затем одним действием вставляются в DOM
- Избегает множественных перерисовок (reflow)

### 5.3. Анимация удаления

```javascript
list.addEventListener('delete-todo', (e) => {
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
    }
});
```

**Проблема:** После анимации нужно удалить элемент из Store, но Store уже вызовет re-render.

**Решение в коде:** Есть баг — `removeTodo` вызывается дважды (в `transitionend` и в `setTimeout`). В продакшене нужно оставить только один вызов.

---

## 6. Валидация и UX в AddTodo

**Файл:** `js/components/AddTodo.js`

```javascript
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
```

### UX-решения:

1. **Мгновенная обратная связь** — ошибка показывается сразу
2. **Автоочистка ошибки** — при вводе текста ошибка исчезает
3. **Фокус на поле** — после ошибки или успешного добавления фокус возвращается
4. **Ограничение длины** — защита от слишком длинных задач

---

## 7. CSS-архитектура

**Файл:** `style.css`

### 7.1. Системные шрифты

```css
body {
    font-family: system-ui, -apple-system, sans-serif;
}
```

Использует нативные шрифты ОС для лучшей производительности и привычного вида.

### 7.2. Анимации

```css
@keyframes fadeIn {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
}

todo-item {
    display: block;
    animation: fadeIn 0.3s ease;
}
```

Плавное появление новых задач.

### 7.3. Переиспользование стилей

Часть стилей определена в Shadow DOM компонента `TodoItem`, часть — глобально. Это пример **гибридного подхода**:
- Глобальные: layout, цвета, шрифты
- Локальные (Shadow DOM): специфичные стили компонента

---

## 8. Сравнение с фреймворками

| Концепция | Vanilla JS (это приложение) | React | Vue |
|-----------|----------------------------|-------|-----|
| **Состояние** | Класс Store с подписчиками | useState, Redux | reactive, Vuex |
| **Компоненты** | Функции + Web Components | Функциональные/Класс компоненты | Options/Composition API |
| **Реактивность** | Ручная подписка через subscribe() | Virtual DOM + ре-рендер | Proxy-based реактивность |
| **Инкапсуляция** | Shadow DOM | JSX + CSS Modules | Scoped CSS |
| **Роутинг** | Не реализован | React Router | Vue Router |
| **Размер** | ~2KB (без зависимостей) | ~40KB (React + ReactDOM) | ~30KB (Vue 3) |

---

## 9. Преимущества этого подхода

### ✅ Плюсы:

1. **Нулевые зависимости** — никаких `npm install`, быстрый запуск
2. **Полный контроль** — вы понимаете каждую строчку кода
3. **Минимальный размер** — идеально для performance-critical приложений
4. **Образовательная ценность** — изучаете фундаментальные концепции
5. **Долгосрочная поддержка** — Web Standards не устаревают

### ⚠️ Минусы:

1. **Больше шаблонного кода** — нет готовых абстракций
2. **Ручное управление памятью** — нужно самому отписываться
3. **Меньше экосистемы** — нет готовых UI-библиотек
4. **Сложнее масштабировать** — на больших проектах нужны дополнительные паттерны

---

## 10. Возможные улучшения

### 10.1. Селекторы для оптимизации

Вместо перерисовки всего списка при любом изменении:

```javascript
// Текущий подход: перерисовка всего списка
store.subscribe(render);

// Улучшенный: подписка только на конкретные данные
const unsubscribe = store.subscribe((state) => {
    // Сравниваем с предыдущим состоянием
    if (prevTodos !== state.todos) {
        renderTodos(state.todos);
    }
});
```

### 10.2. Middleware для Store

Добавить логирование, devtools:

```javascript
class Store {
    constructor(initialState, middlewares = []) {
        this.middlewares = middlewares;
    }
    
    setState(newState) {
        this.middlewares.forEach(mw => mw.before(this.state, newState));
        // ...
        this.middlewares.forEach(mw => mw.after(this.state));
    }
}
```

### 10.3. TypeScript

Добавить типизацию для лучшей поддержки в IDE:

```typescript
interface Todo {
    id: number;
    text: string;
}

interface AppState {
    todos: Todo[];
}

class Store {
    private state: AppState;
    // ...
}
```

### 10.4. Unit-тесты

```javascript
// actions.test.js
describe('addTodo', () => {
    it('должен добавлять задачу с уникальным id', () => {
        const mockStore = {
            getState: () => ({ todos: [] }),
            setState: jest.fn()
        };
        addTodo(mockStore, 'Тест');
        expect(mockStore.setState).toHaveBeenCalledWith({
            todos: [{ id: expect.any(Number), text: 'Тест' }]
        });
    });
});
```

---

## 11. Заключение

Это приложение — превосходный пример того, как современные архитектурные паттерны могут быть реализованы на чистом JavaScript без фреймворков. Оно демонстрирует:

1. **Store Pattern** — единое хранилище состояния с подписчиками
2. **Actions** — инкапсуляция бизнес-логики
3. **Web Components** — нативная компонентная модель с Shadow DOM
4. **IndexedDB** — асинхронное постоянное хранение
5. **Reactive UI** — автоматическое обновление при изменении данных
6. **UX Best Practices** — валидация, анимации, loading states

Изучив этот код, вы получите глубокое понимание принципов, на которых построены React, Vue и другие фреймворки. Это знание сделает вас лучшим разработчиком, независимо от того, какой стек вы выберете для будущих проектов.

---

## Дополнительные ресурсы

- [MDN: Web Components](https://developer.mozilla.org/ru/docs/Web/Web_Components)
- [MDN: IndexedDB](https://developer.mozilla.org/ru/docs/Web/API/IndexedDB_API)
- [Redux Documentation](https://redux.js.org/) — для сравнения с Store pattern
- [Invisible Ink: Building a Reactive Framework](https://invisibleink.blog/) — создание своего фреймворка
