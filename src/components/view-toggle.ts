import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { ViewMode } from '../types/youtube.js';

@customElement('view-toggle')
export class ViewToggle extends LitElement {
    static override styles = css`
    :host {
      display: inline-flex;
    }

    .toggle-group {
      display: inline-flex;
      background: var(--color-bg-surface, #1e2130);
      border: 1.5px solid var(--color-border, rgba(255, 255, 255, 0.08));
      border-radius: var(--radius-md, 0.5rem);
      overflow: hidden;
    }

    button {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 44px;
      height: 44px;
      padding: 0;
      border: none;
      background: transparent;
      color: var(--color-text-muted, #6b7185);
      cursor: pointer;
      transition: all var(--transition-fast, 150ms ease);
    }

    button:hover {
      color: var(--color-text-secondary, #9ba1b5);
      background: var(--color-bg-surface-hover, #252940);
    }

    button[aria-pressed="true"] {
      color: var(--color-accent, #6366f1);
      background: var(--color-accent-subtle, rgba(99, 102, 241, 0.12));
    }

    button:focus-visible {
      outline: 2px solid var(--color-accent, #6366f1);
      outline-offset: -2px;
    }

    button + button {
      border-left: 1px solid var(--color-border, rgba(255, 255, 255, 0.08));
    }

    svg {
      width: 18px;
      height: 18px;
    }
  `;

    @property({ type: String }) mode: ViewMode = 'grid';

    private _setMode(mode: ViewMode) {
        this.mode = mode;
        this.dispatchEvent(
            new CustomEvent('view-changed', {
                detail: { mode },
                bubbles: true,
                composed: true,
            })
        );
    }

    override render() {
        return html`
      <div class="toggle-group" role="group" aria-label="View mode">
        <button
          aria-label="Grid view"
          aria-pressed="${this.mode === 'grid'}"
          @click=${() => this._setMode('grid')}
        >
          <svg viewBox="0 0 18 18" fill="currentColor">
            <rect x="1" y="1" width="7" height="7" rx="1.5"/>
            <rect x="10" y="1" width="7" height="7" rx="1.5"/>
            <rect x="1" y="10" width="7" height="7" rx="1.5"/>
            <rect x="10" y="10" width="7" height="7" rx="1.5"/>
          </svg>
        </button>
        <button
          aria-label="List view"
          aria-pressed="${this.mode === 'list'}"
          @click=${() => this._setMode('list')}
        >
          <svg viewBox="0 0 18 18" fill="currentColor">
            <rect x="1" y="2" width="16" height="3" rx="1"/>
            <rect x="1" y="7.5" width="16" height="3" rx="1"/>
            <rect x="1" y="13" width="16" height="3" rx="1"/>
          </svg>
        </button>
      </div>
    `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'view-toggle': ViewToggle;
    }
}
