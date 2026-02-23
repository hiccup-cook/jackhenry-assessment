import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { SortOrder } from '../types/youtube.js';

@customElement('sort-control')
export class SortControl extends LitElement {
    static override styles = css`
    :host {
      display: inline-block;
    }

    .sort-wrapper {
      display: flex;
      align-items: center;
      gap: var(--space-2, 0.5rem);
    }

    label {
      font-size: var(--font-size-sm, 0.875rem);
      color: var(--color-text-secondary, #9ba1b5);
      font-weight: var(--font-weight-medium, 500);
      white-space: nowrap;
    }

    select {
      appearance: none;
      font-family: var(--font-family, 'Inter', sans-serif);
      font-size: var(--font-size-sm, 0.875rem);
      color: var(--color-text-primary, #e8eaf0);
      background: var(--color-bg-surface, #1e2130);
      border: 1.5px solid var(--color-border, rgba(255, 255, 255, 0.08));
      border-radius: var(--radius-md, 0.5rem);
      padding: var(--space-2, 0.5rem) var(--space-8, 2rem) var(--space-2, 0.5rem) var(--space-3, 0.75rem);
      cursor: pointer;
      outline: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12' fill='%239ba1b5'%3E%3Cpath d='M3.5 4.5L6 7l2.5-2.5'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 0.6rem center;
      transition: all var(--transition-fast, 150ms ease);
      min-height: 44px;
    }

    select:hover {
      border-color: var(--color-border-hover, rgba(255, 255, 255, 0.16));
    }

    select:focus-visible {
      border-color: var(--color-accent, #6366f1);
      box-shadow: 0 0 0 3px var(--color-accent-glow, rgba(99, 102, 241, 0.25));
    }
  `;

    @property({ type: String }) value: SortOrder = 'relevance';

    private _onChange(e: Event) {
        this.value = (e.target as HTMLSelectElement).value as SortOrder;
        this.dispatchEvent(
            new CustomEvent('sort-changed', {
                detail: { order: this.value },
                bubbles: true,
                composed: true,
            })
        );
    }

    override render() {
        return html`
      <div class="sort-wrapper">
        <label for="sort-select">Sort by</label>
        <select id="sort-select" .value=${this.value} @change=${this._onChange} aria-label="Sort results by">
          <option value="relevance">Relevance</option>
          <option value="date">Date</option>
          <option value="rating">Rating</option>
        </select>
      </div>
    `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'sort-control': SortControl;
    }
}
