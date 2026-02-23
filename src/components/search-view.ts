import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import type { VideoItem, SortOrder, ViewMode } from '../types/youtube.js';
import { youtubeApi } from '../services/youtube-api.js';
import { BookmarkChangedEvent } from '../services/bookmark-store.js';
import './search-bar.js';
import './sort-control.js';
import './view-toggle.js';
import './video-list.js';

@customElement('search-view')
export class SearchView extends LitElement {
    static override styles = css`
    :host {
      display: block;
    }

    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-3, 0.75rem);
      margin-bottom: var(--space-6, 1.5rem);
    }

    search-bar {
      flex: 1;
      min-width: 200px;
    }

    .toolbar-actions {
      display: flex;
      align-items: center;
      gap: var(--space-3, 0.75rem);
    }

    .results-info {
      font-size: var(--font-size-sm, 0.875rem);
      color: var(--color-text-muted, #6b7185);
      margin-bottom: var(--space-4, 1rem);
    }

    @media (max-width: 600px) {
      .toolbar {
        flex-direction: column;
        align-items: stretch;
      }
      .toolbar-actions {
        justify-content: space-between;
      }
    }
  `;

    @state() private _videos: VideoItem[] = [];
    @state() private _query = '';
    @state() private _sortOrder: SortOrder = 'relevance';
    @state() private _viewMode: ViewMode = 'grid';
    @state() private _loading = false;
    @state() private _error = '';
    @state() private _nextPageToken?: string;
    @state() private _bookmarkVersion = 0;

    private _boundBookmarkHandler = () => {
        this._bookmarkVersion++;
    };

    override connectedCallback() {
        super.connectedCallback();
        window.addEventListener(BookmarkChangedEvent.eventName, this._boundBookmarkHandler);
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        window.removeEventListener(BookmarkChangedEvent.eventName, this._boundBookmarkHandler);
    }

    private async _onSearch(e: CustomEvent<{ query: string }>) {
        this._query = e.detail.query;
        this._videos = [];
        this._nextPageToken = undefined;
        this._error = '';

        if (!this._query.trim()) return;
        await this._fetchResults();
    }

    private async _onSortChanged(e: CustomEvent<{ order: SortOrder }>) {
        this._sortOrder = e.detail.order;
        if (!this._query.trim()) return;
        this._videos = [];
        this._nextPageToken = undefined;
        await this._fetchResults();
    }

    private _onViewChanged(e: CustomEvent<{ mode: ViewMode }>) {
        this._viewMode = e.detail.mode;
    }

    private async _onLoadMore() {
        if (!this._nextPageToken || this._loading) return;
        await this._fetchResults(true);
    }

    private async _fetchResults(append = false) {
        if (!youtubeApi.hasApiKey()) {
            this._error = 'Please set your YouTube API key in settings.';
            return;
        }

        this._loading = true;
        this._error = '';

        try {
            const result = await youtubeApi.search(
                this._query,
                this._sortOrder,
                append ? this._nextPageToken : undefined
            );

            if (append) {
                this._videos = [...this._videos, ...result.videos];
            } else {
                this._videos = result.videos;
            }
            this._nextPageToken = result.nextPageToken;
        } catch (err: unknown) {
            if (err instanceof DOMException && err.name === 'AbortError') return;
            this._error =
                err instanceof Error ? err.message : 'An unexpected error occurred.';
        } finally {
            this._loading = false;
        }
    }

    override render() {
        // Use _bookmarkVersion to trigger re-render on bookmark changes
        void this._bookmarkVersion;

        return html`
      <div class="toolbar">
        <search-bar @search-query=${this._onSearch}></search-bar>
        <div class="toolbar-actions">
          <sort-control
            .value=${this._sortOrder}
            @sort-changed=${this._onSortChanged}
          ></sort-control>
          <view-toggle
            .mode=${this._viewMode}
            @view-changed=${this._onViewChanged}
          ></view-toggle>
        </div>
      </div>

      ${this._query && this._videos.length > 0
                ? html`<p class="results-info" aria-live="polite">
            Showing ${this._videos.length} results for "<strong>${this._query}</strong>"
          </p>`
                : ''
            }

      <video-list
        .videos=${this._videos}
        .viewMode=${this._viewMode}
        .loading=${this._loading}
        .error=${this._error}
        .hasMore=${!!this._nextPageToken}
        emptyTitle=${this._query ? 'No results found' : 'Search for YouTube videos'}
        emptyText=${this._query
                ? 'Try different keywords or check your API key settings.'
                : 'Enter a keyword above to discover videos.'}
        @load-more=${this._onLoadMore}
      ></video-list>
    `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'search-view': SearchView;
    }
}
