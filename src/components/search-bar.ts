import { LitElement, html, css } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';

@customElement('search-bar')
export class SearchBar extends LitElement {
    static override styles = css`
    :host {
      display: block;
      width: 100%;
    }

    .search-container {
      position: relative;
      display: flex;
      align-items: center;
    }

    .search-icon {
      position: absolute;
      left: var(--space-4, 1rem);
      width: 20px;
      height: 20px;
      color: var(--color-text-muted, #6b7185);
      pointer-events: none;
      transition: color var(--transition-fast, 150ms ease);
    }

    input {
      width: 100%;
      padding: var(--space-3, 0.75rem) var(--space-4, 1rem);
      padding-left: 2.75rem;
      padding-right: 2.75rem;
      font-family: var(--font-family, 'Inter', sans-serif);
      font-size: var(--font-size-base, 1rem);
      color: var(--color-text-primary, #e8eaf0);
      background: var(--color-bg-surface, #1e2130);
      border: 1.5px solid var(--color-border, rgba(255, 255, 255, 0.08));
      border-radius: var(--radius-xl, 1rem);
      outline: none;
      transition: all var(--transition-normal, 250ms ease);
    }

    input::placeholder {
      color: var(--color-text-muted, #6b7185);
    }

    input:focus {
      border-color: var(--color-accent, #6366f1);
      box-shadow: 0 0 0 3px var(--color-accent-glow, rgba(99, 102, 241, 0.25));
    }

    input:focus ~ .search-icon {
      color: var(--color-accent, #6366f1);
    }

    .clear-btn {
      position: absolute;
      right: var(--space-3, 0.75rem);
      display: flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      padding: 0;
      background: var(--color-bg-surface-hover, #252940);
      border: none;
      border-radius: var(--radius-full, 9999px);
      color: var(--color-text-secondary, #9ba1b5);
      cursor: pointer;
      opacity: 0;
      transform: scale(0.8);
      transition: all var(--transition-fast, 150ms ease);
    }

    .clear-btn.visible {
      opacity: 1;
      transform: scale(1);
    }

    .clear-btn:hover {
      background: var(--color-accent-subtle, rgba(99, 102, 241, 0.12));
      color: var(--color-text-primary, #e8eaf0);
    }

    .clear-btn:focus-visible {
      outline: 2px solid var(--color-accent, #6366f1);
      outline-offset: 2px;
    }
  `;

    @property({ type: String }) value = '';
    @query('input') private _input!: HTMLInputElement;

    private _debounceTimer?: ReturnType<typeof setTimeout>;

    private _onInput(e: Event) {
        const val = (e.target as HTMLInputElement).value;
        this.value = val;
        clearTimeout(this._debounceTimer);
        this._debounceTimer = setTimeout(() => {
            this._emitSearch(val);
        }, 350);
    }

    private _onKeydown(e: KeyboardEvent) {
        if (e.key === 'Enter') {
            clearTimeout(this._debounceTimer);
            this._emitSearch(this.value);
        }
    }

    private _clear() {
        this.value = '';
        this._input.value = '';
        this._emitSearch('');
        this._input.focus();
    }

    private _emitSearch(query: string) {
        this.dispatchEvent(
            new CustomEvent('search-query', {
                detail: { query },
                bubbles: true,
                composed: true,
            })
        );
    }

    override render() {
        return html`
      <div class="search-container">
        <input
          type="search"
          placeholder="Search YouTube videos…"
          aria-label="Search YouTube videos"
          .value=${this.value}
          @input=${this._onInput}
          @keydown=${this._onKeydown}
        />
        <svg class="search-icon" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"/>
        </svg>
        <button
          class="clear-btn ${this.value ? 'visible' : ''}"
          @click=${this._clear}
          aria-label="Clear search"
          tabindex="${this.value ? '0' : '-1'}"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
            <path d="M13.3 0.7a1 1 0 00-1.4 0L7 5.6 2.1 0.7a1 1 0 00-1.4 1.4L5.6 7 0.7 11.9a1 1 0 101.4 1.4L7 8.4l4.9 4.9a1 1 0 001.4-1.4L8.4 7l4.9-4.9a1 1 0 000-1.4z"/>
          </svg>
        </button>
      </div>
    `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'search-bar': SearchBar;
    }
}
