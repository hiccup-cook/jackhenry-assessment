import { LitElement, html, css, nothing } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { youtubeApi } from '../services/youtube-api.js';
import { bookmarkStore, BookmarkChangedEvent } from '../services/bookmark-store.js';
import './search-view.js';
import './bookmarks-view.js';

type Tab = 'search' | 'bookmarks';

@customElement('app-shell')
export class AppShell extends LitElement {
    static override styles = css`
    :host {
      display: block;
      min-height: 100vh;
    }

    /* ── Header ── */
    header {
      position: sticky;
      top: 0;
      z-index: 100;
      backdrop-filter: blur(16px) saturate(180%);
      -webkit-backdrop-filter: blur(16px) saturate(180%);
      background: var(--color-bg-glass, rgba(30, 33, 48, 0.75));
      border-bottom: 1px solid var(--color-border, rgba(255, 255, 255, 0.08));
    }

    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: 1280px;
      margin: 0 auto;
      padding: var(--space-3, 0.75rem) var(--space-4, 1rem);
    }

    .brand {
      display: flex;
      align-items: center;
      gap: var(--space-3, 0.75rem);
    }

    .logo {
      width: 32px;
      height: 32px;
      background: linear-gradient(135deg, var(--color-accent, #6366f1), #a855f7);
      border-radius: var(--radius-md, 0.5rem);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .logo svg {
      width: 18px;
      height: 18px;
      color: white;
    }

    .brand-name {
      font-size: var(--font-size-lg, 1.125rem);
      font-weight: var(--font-weight-bold, 700);
      color: var(--color-text-primary, #e8eaf0);
    }

    .brand-tag {
      font-size: var(--font-size-xs, 0.75rem);
      color: var(--color-text-muted, #6b7185);
      margin-left: var(--space-2, 0.5rem);
      display: none;
    }

    @media (min-width: 640px) {
      .brand-tag { display: inline; }
    }

    /* ── Tab Navigation ── */
    nav {
      display: flex;
      gap: var(--space-1, 0.25rem);
    }

    .tab-btn {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2, 0.5rem);
      padding: var(--space-2, 0.5rem) var(--space-4, 1rem);
      font-family: var(--font-family, 'Inter', sans-serif);
      font-size: var(--font-size-sm, 0.875rem);
      font-weight: var(--font-weight-medium, 500);
      color: var(--color-text-secondary, #9ba1b5);
      background: transparent;
      border: none;
      border-radius: var(--radius-md, 0.5rem);
      cursor: pointer;
      transition: all var(--transition-fast, 150ms ease);
      min-height: 44px;
    }

    .tab-btn:hover {
      color: var(--color-text-primary, #e8eaf0);
      background: var(--color-bg-surface-hover, #252940);
    }

    .tab-btn[aria-selected="true"] {
      color: var(--color-accent-hover, #818cf8);
      background: var(--color-accent-subtle, rgba(99, 102, 241, 0.12));
    }

    .tab-btn:focus-visible {
      outline: 2px solid var(--color-accent, #6366f1);
      outline-offset: 2px;
    }

    .tab-btn svg {
      width: 16px;
      height: 16px;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 20px;
      height: 20px;
      padding: 0 6px;
      font-size: 0.6875rem;
      font-weight: var(--font-weight-semibold, 600);
      background: var(--color-bookmark, #f59e0b);
      color: #1a1a2e;
      border-radius: var(--radius-full, 9999px);
    }

    /* ── Settings Button ── */
    .settings-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      padding: 0;
      background: transparent;
      border: 1.5px solid var(--color-border, rgba(255, 255, 255, 0.08));
      border-radius: var(--radius-md, 0.5rem);
      color: var(--color-text-muted, #6b7185);
      cursor: pointer;
      transition: all var(--transition-fast, 150ms ease);
    }

    .settings-btn:hover {
      border-color: var(--color-border-hover, rgba(255, 255, 255, 0.16));
      color: var(--color-text-secondary, #9ba1b5);
    }

    .settings-btn:focus-visible {
      outline: 2px solid var(--color-accent, #6366f1);
      outline-offset: 2px;
    }

    .settings-btn svg {
      width: 18px;
      height: 18px;
    }

    /* ── Main Content ── */
    main {
      max-width: 1280px;
      margin: 0 auto;
      padding: var(--space-6, 1.5rem) var(--space-4, 1rem);
    }

    /* ── API Key Dialog ── */
    .dialog-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(4px);
      animation: fadeInBackdrop 0.2s ease;
    }

    @keyframes fadeInBackdrop {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .dialog {
      width: 90%;
      max-width: 440px;
      background: var(--color-bg-secondary, #171923);
      border: 1px solid var(--color-border, rgba(255, 255, 255, 0.08));
      border-radius: var(--radius-xl, 1rem);
      padding: var(--space-8, 2rem);
      box-shadow: var(--shadow-lg, 0 8px 24px rgba(0, 0, 0, 0.5));
      animation: scaleInDialog 0.25s ease;
    }

    @keyframes scaleInDialog {
      from { transform: scale(0.95); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }

    .dialog h2 {
      font-size: var(--font-size-xl, 1.375rem);
      font-weight: var(--font-weight-bold, 700);
      color: var(--color-text-primary, #e8eaf0);
      margin: 0 0 var(--space-2, 0.5rem) 0;
    }

    .dialog p {
      font-size: var(--font-size-sm, 0.875rem);
      color: var(--color-text-secondary, #9ba1b5);
      margin: 0 0 var(--space-6, 1.5rem) 0;
      line-height: var(--line-height-normal, 1.5);
    }

    .dialog input {
      width: 100%;
      padding: var(--space-3, 0.75rem);
      font-family: var(--font-family, 'Inter', sans-serif);
      font-size: var(--font-size-base, 1rem);
      color: var(--color-text-primary, #e8eaf0);
      background: var(--color-bg-surface, #1e2130);
      border: 1.5px solid var(--color-border, rgba(255, 255, 255, 0.08));
      border-radius: var(--radius-md, 0.5rem);
      outline: none;
      transition: border-color var(--transition-fast, 150ms ease);
    }

    .dialog input:focus {
      border-color: var(--color-accent, #6366f1);
      box-shadow: 0 0 0 3px var(--color-accent-glow, rgba(99, 102, 241, 0.25));
    }

    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--space-3, 0.75rem);
      margin-top: var(--space-6, 1.5rem);
    }

    .btn-primary {
      padding: var(--space-2, 0.5rem) var(--space-6, 1.5rem);
      font-family: var(--font-family, 'Inter', sans-serif);
      font-size: var(--font-size-sm, 0.875rem);
      font-weight: var(--font-weight-semibold, 600);
      color: white;
      background: var(--color-accent, #6366f1);
      border: none;
      border-radius: var(--radius-md, 0.5rem);
      cursor: pointer;
      transition: all var(--transition-fast, 150ms ease);
      min-height: 44px;
    }

    .btn-primary:hover {
      background: var(--color-accent-hover, #818cf8);
      box-shadow: var(--shadow-glow, 0 0 20px rgba(99, 102, 241, 0.25));
    }

    .btn-primary:focus-visible {
      outline: 2px solid var(--color-accent, #6366f1);
      outline-offset: 2px;
    }

    .btn-secondary {
      padding: var(--space-2, 0.5rem) var(--space-6, 1.5rem);
      font-family: var(--font-family, 'Inter', sans-serif);
      font-size: var(--font-size-sm, 0.875rem);
      font-weight: var(--font-weight-medium, 500);
      color: var(--color-text-secondary, #9ba1b5);
      background: transparent;
      border: 1.5px solid var(--color-border, rgba(255, 255, 255, 0.08));
      border-radius: var(--radius-md, 0.5rem);
      cursor: pointer;
      transition: all var(--transition-fast, 150ms ease);
      min-height: 44px;
    }

    .btn-secondary:hover {
      border-color: var(--color-border-hover, rgba(255, 255, 255, 0.16));
      color: var(--color-text-primary, #e8eaf0);
    }

    .btn-secondary:focus-visible {
      outline: 2px solid var(--color-accent, #6366f1);
      outline-offset: 2px;
    }

    /* ── Footer ── */
    footer {
      max-width: 1280px;
      margin: 0 auto;
      padding: var(--space-8, 2rem) var(--space-4, 1rem);
      text-align: center;
      font-size: var(--font-size-xs, 0.75rem);
      color: var(--color-text-muted, #6b7185);
      border-top: 1px solid var(--color-border, rgba(255, 255, 255, 0.08));
    }
  `;

    @state() private _activeTab: Tab = 'search';
    @state() private _showApiKeyDialog = false;
    @state() private _apiKeyInput = '';
    @state() private _bookmarkCount = 0;

    private _boundUpdateCount = () => {
        this._bookmarkCount = bookmarkStore.count;
    };

    override connectedCallback() {
        super.connectedCallback();
        window.addEventListener(BookmarkChangedEvent.eventName, this._boundUpdateCount);
        this._bookmarkCount = bookmarkStore.count;

        // Show dialog if no API key is set
        if (!youtubeApi.hasApiKey()) {
            this._showApiKeyDialog = true;
        }
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        window.removeEventListener(BookmarkChangedEvent.eventName, this._boundUpdateCount);
    }

    private _switchTab(tab: Tab) {
        this._activeTab = tab;
    }

    private _openSettings() {
        this._apiKeyInput = youtubeApi.apiKey;
        this._showApiKeyDialog = true;
    }

    private _saveApiKey() {
        const key = this._apiKeyInput.trim();
        if (key) {
            youtubeApi.setApiKey(key);
            this._showApiKeyDialog = false;
        }
    }

    private _onDialogKeydown(e: KeyboardEvent) {
        if (e.key === 'Escape') {
            if (youtubeApi.hasApiKey()) {
                this._showApiKeyDialog = false;
            }
        } else if (e.key === 'Enter') {
            this._saveApiKey();
        }
    }

    private _renderDialog() {
        if (!this._showApiKeyDialog) return nothing;
        return html`
      <div
        class="dialog-backdrop"
        @keydown=${this._onDialogKeydown}
      >
        <div class="dialog" role="dialog" aria-labelledby="dialog-title" aria-modal="true">
          <h2 id="dialog-title">YouTube API Key</h2>
          <p>
            Enter your YouTube Data API v3 key to search for videos.
            You can get one from the
            <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer"
              style="color: var(--color-accent-hover);">Google Cloud Console</a>.
          </p>
          <input
            type="text"
            placeholder="AIza..."
            aria-label="YouTube API Key"
            .value=${this._apiKeyInput}
            @input=${(e: Event) => {
                this._apiKeyInput = (e.target as HTMLInputElement).value;
            }}
          />
          <div class="dialog-actions">
            ${youtubeApi.hasApiKey()
                ? html`<button class="btn-secondary" @click=${() => { this._showApiKeyDialog = false; }}>Cancel</button>`
                : nothing
            }
            <button class="btn-primary" @click=${this._saveApiKey}>Save Key</button>
          </div>
        </div>
      </div>
    `;
    }

    override render() {
        return html`
      <header>
        <div class="header-inner">
          <div class="brand">
            <div class="logo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="5 3 19 12 5 21 5 3"/>
              </svg>
            </div>
            <span class="brand-name">YT Search</span>
            <span class="brand-tag">Jack Henry</span>
          </div>

          <nav role="tablist" aria-label="Main navigation">
            <button
              class="tab-btn"
              role="tab"
              id="tab-search"
              aria-selected="${this._activeTab === 'search'}"
              aria-controls="panel-search"
              @click=${() => this._switchTab('search')}
            >
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"/>
              </svg>
              Search
            </button>
            <button
              class="tab-btn"
              role="tab"
              id="tab-bookmarks"
              aria-selected="${this._activeTab === 'bookmarks'}"
              aria-controls="panel-bookmarks"
              @click=${() => this._switchTab('bookmarks')}
            >
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z"/>
              </svg>
              Bookmarks
              ${this._bookmarkCount > 0
                ? html`<span class="badge">${this._bookmarkCount}</span>`
                : nothing
            }
            </button>
          </nav>

          <button
            class="settings-btn"
            aria-label="API Key Settings"
            @click=${this._openSettings}
          >
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd"/>
            </svg>
          </button>
        </div>
      </header>

      <main id="main-content">
        <div
          role="tabpanel"
          id="panel-search"
          aria-labelledby="tab-search"
          ?hidden=${this._activeTab !== 'search'}
        >
          ${this._activeTab === 'search' ? html`<search-view></search-view>` : nothing}
        </div>
        <div
          role="tabpanel"
          id="panel-bookmarks"
          aria-labelledby="tab-bookmarks"
          ?hidden=${this._activeTab !== 'bookmarks'}
        >
          ${this._activeTab === 'bookmarks' ? html`<bookmarks-view></bookmarks-view>` : nothing}
        </div>
      </main>

      <footer>
        Built with Lit · Jack Henry & Associates Interview Exercise
      </footer>

      ${this._renderDialog()}
    `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'app-shell': AppShell;
    }
}
