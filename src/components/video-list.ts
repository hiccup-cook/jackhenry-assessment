import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, query as queryEl } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import type { VideoItem, ViewMode } from '../types/youtube.js';
import { bookmarkStore } from '../services/bookmark-store.js';
import './video-card.js';

@customElement('video-list')
export class VideoList extends LitElement {
    static override styles = css`
    :host {
      display: block;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: var(--space-6, 1.5rem);
    }

    .list {
      display: flex;
      flex-direction: column;
      gap: var(--space-4, 1rem);
    }

    /* ── Skeleton Loading ── */
    .skeleton-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: var(--space-6, 1.5rem);
    }

    .skeleton-card {
      background: var(--color-bg-surface, #1e2130);
      border: 1px solid var(--color-border, rgba(255, 255, 255, 0.08));
      border-radius: var(--radius-lg, 0.75rem);
      overflow: hidden;
    }

    .skeleton-thumb {
      aspect-ratio: 16 / 9;
      background: linear-gradient(90deg, #1e2130 25%, #2a2e45 50%, #1e2130 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s ease-in-out infinite;
    }

    .skeleton-content {
      padding: var(--space-4, 1rem);
      display: flex;
      flex-direction: column;
      gap: var(--space-2, 0.5rem);
    }

    .skeleton-line {
      height: 14px;
      border-radius: var(--radius-sm, 0.375rem);
      background: linear-gradient(90deg, #1e2130 25%, #2a2e45 50%, #1e2130 75%);
      background-size: 200% 100%;
      animation: shimmer 1.5s ease-in-out infinite;
    }

    .skeleton-line.lg { width: 85%; height: 16px; }
    .skeleton-line.md { width: 60%; }
    .skeleton-line.sm { width: 40%; }

    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    /* ── Empty State ── */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--space-12, 3rem) var(--space-4, 1rem);
      text-align: center;
    }

    .empty-icon {
      width: 64px;
      height: 64px;
      color: var(--color-text-muted, #6b7185);
      margin-bottom: var(--space-4, 1rem);
      opacity: 0.5;
    }

    .empty-title {
      font-size: var(--font-size-lg, 1.125rem);
      font-weight: var(--font-weight-semibold, 600);
      color: var(--color-text-secondary, #9ba1b5);
      margin-bottom: var(--space-2, 0.5rem);
    }

    .empty-text {
      font-size: var(--font-size-sm, 0.875rem);
      color: var(--color-text-muted, #6b7185);
      max-width: 320px;
    }

    /* ── Sentinel for infinite scroll ── */
    .sentinel {
      height: 1px;
      width: 100%;
    }

    /* ── Error ── */
    .error-state {
      display: flex;
      align-items: center;
      gap: var(--space-3, 0.75rem);
      padding: var(--space-4, 1rem);
      background: rgba(239, 68, 68, 0.08);
      border: 1px solid rgba(239, 68, 68, 0.2);
      border-radius: var(--radius-lg, 0.75rem);
      color: #fca5a5;
      font-size: var(--font-size-sm, 0.875rem);
    }

    .error-state svg {
      flex-shrink: 0;
      width: 20px;
      height: 20px;
      color: var(--color-danger, #ef4444);
    }

    @media (max-width: 640px) {
      .grid {
        grid-template-columns: 1fr;
      }
      .skeleton-grid {
        grid-template-columns: 1fr;
      }
    }
  `;

    @property({ type: Array }) videos: VideoItem[] = [];
    @property({ type: String }) viewMode: ViewMode = 'grid';
    @property({ type: Boolean }) loading = false;
    @property({ type: String }) error = '';
    @property({ type: String }) emptyTitle = 'No videos found';
    @property({ type: String }) emptyText = '';
    @property({ type: Boolean }) hasMore = false;

    @queryEl('.sentinel') private _sentinel?: HTMLElement;
    private _observer?: IntersectionObserver;

    override connectedCallback() {
        super.connectedCallback();
        // Defer observer setup to next frame
        requestAnimationFrame(() => this._setupObserver());
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        this._observer?.disconnect();
    }

    override updated() {
        // Re-observe sentinel when DOM updates
        if (this._sentinel && this._observer) {
            this._observer.observe(this._sentinel);
        }
    }

    private _setupObserver() {
        this._observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting && this.hasMore && !this.loading) {
                    this.dispatchEvent(
                        new CustomEvent('load-more', { bubbles: true, composed: true })
                    );
                }
            },
            { rootMargin: '200px' }
        );
    }

    private _onToggleBookmark(e: CustomEvent<{ video: VideoItem }>) {
        const video = e.detail.video;
        bookmarkStore.toggle(video);
    }

    private _renderSkeleton() {
        return html`
      <div class="skeleton-grid" aria-hidden="true">
        ${Array.from({ length: 6 }, () => html`
          <div class="skeleton-card">
            <div class="skeleton-thumb"></div>
            <div class="skeleton-content">
              <div class="skeleton-line lg"></div>
              <div class="skeleton-line md"></div>
              <div class="skeleton-line sm"></div>
            </div>
          </div>
        `)}
      </div>
      <div aria-live="polite" class="sr-only">Loading videos…</div>
    `;
    }

    override render() {
        if (this.error) {
            return html`
        <div class="error-state" role="alert">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
          </svg>
          <span>${this.error}</span>
        </div>
      `;
        }

        if (this.loading && this.videos.length === 0) {
            return this._renderSkeleton();
        }

        if (!this.loading && this.videos.length === 0) {
            return html`
        <div class="empty-state">
          <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/>
          </svg>
          <h3 class="empty-title">${this.emptyTitle}</h3>
          ${this.emptyText ? html`<p class="empty-text">${this.emptyText}</p>` : nothing}
        </div>
      `;
        }

        const isCompact = this.viewMode === 'list';

        return html`
      <div class="${this.viewMode === 'grid' ? 'grid' : 'list'}" role="list" aria-label="Video results">
        ${repeat(
            this.videos,
            (v) => v.id,
            (v) => html`
            <div role="listitem">
              <video-card
                .video=${v}
                ?bookmarked=${bookmarkStore.has(v.id)}
                ?compact=${isCompact}
                @toggle-bookmark=${this._onToggleBookmark}
              ></video-card>
            </div>
          `
        )}
      </div>
      ${this.loading
                ? html`<div aria-live="polite" style="text-align:center;padding:var(--space-6, 1.5rem);color:var(--color-text-muted);">Loading more…</div>`
                : nothing
            }
      ${this.hasMore ? html`<div class="sentinel"></div>` : nothing}
    `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'video-list': VideoList;
    }
}
