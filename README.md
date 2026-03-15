# Todo App

A modern Vanilla JavaScript Todo application with IndexedDB persistence, Store pattern for state management, and Web Components.

## Features

- ✅ Add, remove, and manage todos
- 💾 Persistent storage using IndexedDB
- 🎨 Clean UI with animations
- 📦 Modular architecture (ES6 modules)
- 🔌 Web Components for UI isolation
- 🧪 Comprehensive test suite

## Project Structure

```
/workspace/
├── index.htm              # Main application entry point
├── style.css              # Global styles
├── js/
│   ├── main.js            # Application initialization
│   ├── store.js           # State management (Store pattern)
│   ├── db.js              # IndexedDB wrapper
│   ├── actions.js         # Business logic functions
│   └── components/        # UI components
│       ├── App.js         # Root component
│       ├── AddTodo.js     # Add todo form
│       ├── TodoList.js    # Todo list container
│       └── TodoItem.js    # Individual todo item (Web Component)
└── tests/                 # Test suite
    ├── index.html         # Browser-based tests
    └── README.md          # Testing documentation
```

## Getting Started

### Running the Application

1. Start a local web server:
```bash
cd /workspace
python -m http.server 8080
```

2. Open in browser:
```
http://localhost:8080/index.htm
```

### Running Tests

1. Start the server (if not already running):
```bash
python -m http.server 8080
```

2. Open test suite in browser:
```
http://localhost:8080/tests/index.html
```

See [tests/README.md](tests/README.md) for detailed testing documentation.

## Architecture

### State Management
The app uses a Redux-like Store pattern:
- **Single source of truth**: All state in one object
- **Immutable updates**: setState creates new state objects
- **Subscriber pattern**: Components subscribe to state changes

### Data Persistence
- **IndexedDB**: Client-side storage for todos
- **Auto-save**: State automatically persisted on every change
- **Load on startup**: Previous state restored on app launch

### Components
- **Web Components**: Custom elements with Shadow DOM encapsulation
- **Unidirectional data flow**: Store → Components → Actions → Store

## API

### Store
```javascript
const store = new Store(initialState);
store.getState();           // Get current state (immutable copy)
store.setState(newState);   // Update state (shallow merge)
store.subscribe(listener);  // Subscribe to changes
```

### Actions
```javascript
import { addTodo, removeTodo } from './js/actions.js';

addTodo(store, 'Task text');    // Returns true/false
removeTodo(store, todoId);      // Removes by ID
```

## Development

### Adding Features
1. Add business logic to `actions.js`
2. Update state via `store.setState()`
3. Create/update components in `components/`
4. Add tests to `tests/index.html`

### Code Style
- ES6+ JavaScript
- Functional programming for actions
- Object-oriented for Store and Components
- Async/await for asynchronous operations

## License

MIT