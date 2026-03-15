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