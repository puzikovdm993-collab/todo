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
        this.shadowRoot.innerHTML = `
            <style>
                li {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 12px 16px;
                    background: #fafafa;
                    border-radius: 8px;
                    margin-bottom: 8px;
                    transition: background 0.2s, opacity 0.3s, transform 0.3s;
                    list-style: none;
                }
                li:hover {
                    background: #f0f0f0;
                }
                span {
                    font-size: 1rem;
                    color: #333;
                }
                button {
                    background: none;
                    border: none;
                    color: #999;
                    font-size: 1.2rem;
                    cursor: pointer;
                    padding: 4px 8px;
                    border-radius: 6px;
                    transition: all 0.2s;
                }
                button:hover {
                    background: #ff4444;
                    color: white;
                }
            </style>
            <li>
                <span>${text}</span>
                <button class="delete-btn">✕</button>
            </li>
        `;
    }
}

if (!customElements.get('todo-item')) {
    customElements.define('todo-item', TodoItem);
}

export default TodoItem;