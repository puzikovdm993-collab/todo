# Todo App Tests

## Running Tests

### Browser-based tests (Recommended)

Open `tests/index.html` in a modern browser:

```bash
# Using Python's built-in server
cd /workspace
python -m http.server 8080

# Then open in browser:
# http://localhost:8080/tests/index.html
```

Or simply open the file directly in your browser (some browsers may block ES6 modules with file:// protocol).

### Test Coverage

The test suite includes:

#### Store Tests (8 tests)
- ✅ Initial state initialization
- ✅ Default empty state
- ✅ State updates with setState
- ✅ Shallow merge behavior
- ✅ Immutability (getState returns copy)
- ✅ Listener notifications
- ✅ Unsubscribe functionality
- ✅ Multiple listeners support

#### Actions Tests (10 tests)
- ✅ addTodo with valid text
- ✅ addTodo trims whitespace
- ✅ addTodo rejects empty string
- ✅ addTodo rejects whitespace-only string
- ✅ addTodo generates unique IDs
- ✅ addTodo appends to existing todos
- ✅ removeTodo removes by ID
- ✅ removeTodo handles non-existent ID
- ✅ removeTodo handles empty list
- ✅ removeTodo preserves order

#### DB Module Tests (1 test)
- ✅ Exports verification (openDB, saveState, loadState)

## Test Results Format

Tests are displayed in a visual format with:
- 🟢 Green checkmarks for passing tests
- 🔴 Red X marks for failing tests
- Error messages for failures
- Summary statistics

## Adding New Tests

To add new tests, edit `tests/index.html` and follow the pattern:

```javascript
// Add to appropriate test suite
{
    const store = new Store({ /* initial state */ });
    // Perform action
    const passed = /* assertion */;
    addTest(suiteName, 'Test description', passed);
}
```

## Note on Component Tests

Component tests (AddTodo, TodoList, TodoItem, App) require DOM manipulation and are best tested with a dedicated testing framework like Jest or Vitest. The current browser-based tests focus on the core business logic (Store and Actions).

For comprehensive component testing, consider setting up:
- Jest + jsdom for unit tests
- Testing Library for component tests
- Mock IndexedDB for DB tests
