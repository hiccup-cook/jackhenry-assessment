import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import type { VideoItem, ViewMode } from '../types/youtube.js';
import { bookmarkStore, BookmarkChangedEvent } from '../services/bookmark-store.js';
import './view-toggle.js';
import './video-list.js';

@customElement('bookmarks-view')
export class BookmarksView extends LitElement {
    static override styles = css`
    :host {
      display: block;
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-6, 1.5rem);
    }

    .title-row {
      display: flex;
      align-items: center;
      gap: var(--space-3, 0.75rem);
    }

    h2 {
      font-size: var(--font-size-xl, 1.375rem);
      font-weight: var(--font-weight-bold, 700);
      color: var(--color-text-primary, #e8eaf0);
      margin: 0;
    }

    .count-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 24px;
      height: 24px;
      padding: 0 var(--space-2, 0.5rem);
      font-size: var(--font-size-xs, 0.75rem);
      font-weight: var(--font-weight-semibold, 600);
      color: var(--color-bookmark, #f59e0b);
      background: rgba(245, 158, 11, 0.12);
      border-radius: var(--radius-full, 9999px);
    }
  `;

    @state() private _bookmarks: VideoItem[] = [];
    @state() private _viewMode: ViewMode = 'grid';

    private _boundRefresh = () => this._refresh();

    override connectedCallback() {
        super.connectedCallback();
        window.addEventListener(BookmarkChangedEvent.eventName, this._boundRefresh);
        this._refresh();
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        window.removeEventListener(BookmarkChangedEvent.eventName, this._boundRefresh);
    }

    private _refresh() {
        this._bookmarks = bookmarkStore.getAll();
    }

    private _onViewChanged(e: CustomEvent<{ mode: ViewMode }>) {
        this._viewMode = e.detail.mode;
    }

    override render() {
        return html`
      <div class="header">
        <div class="title-row">
          <h2>Saved Videos</h2>
          ${this._bookmarks.length > 0
                ? html`<span class="count-badge">${this._bookmarks.length}</span>`
                : ''
            }
        </div>
        <view-toggle
          .mode=${this._viewMode}
          @view-changed=${this._onViewChanged}
        ></view-toggle>
      </div>

      <video-list
        .videos=${this._bookmarks}
        .viewMode=${this._viewMode}
        .loading=${false}
        .hasMore=${false}
        emptyTitle="No saved videos yet"
        emptyText="Bookmark videos from your search results and they'll appear here."
      ></video-list>
    `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'bookmarks-view': BookmarksView;
    }
}
