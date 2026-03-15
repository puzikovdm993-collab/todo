const DB_NAME = 'TodoApp';
const DB_VERSION = 1;
const STORE_NAME = 'state';

let db = null;

// Открытие базы данных (создание хранилища при необходимости)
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
                // Хранилище типа key-value (ключ — строка)
                db.createObjectStore(STORE_NAME);
            }
        };
    });
};

// Сохранение всего состояния (объект с полем todos)
export const saveState = (state) => {
    return new Promise((resolve, reject) => {
        if (!db) return reject(new Error('DB not initialized'));
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const request = store.put(state, 'appState'); // ключ 'appState'
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
};

// Загрузка состояния (возвращает null, если ничего не сохранено)
export const loadState = () => {
    return new Promise((resolve, reject) => {
        if (!db) return reject(new Error('DB not initialized'));
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const request = store.get('appState');
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
    });
};