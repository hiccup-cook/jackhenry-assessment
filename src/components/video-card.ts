import { LitElement, html, css, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { VideoItem } from '../types/youtube.js';

@customElement('video-card')
export class VideoCard extends LitElement {
    static override styles = css`
    :host {
      display: block;
      animation: fadeIn 0.3s ease both;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .card {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: var(--color-bg-surface, #1e2130);
      border: 1px solid var(--color-border, rgba(255, 255, 255, 0.08));
      border-radius: var(--radius-lg, 0.75rem);
      overflow: hidden;
      transition: all var(--transition-normal, 250ms ease);
    }

    .card:hover {
      border-color: var(--color-border-hover, rgba(255, 255, 255, 0.16));
      box-shadow: var(--shadow-md, 0 4px 12px rgba(0, 0, 0, 0.4));
      transform: translateY(-2px);
    }

    /* ── List Mode ── */
    :host([compact]) .card {
      flex-direction: row;
      height: auto;
    }

    .thumbnail-wrapper {
      position: relative;
      aspect-ratio: 16 / 9;
      overflow: hidden;
      background: var(--color-bg-secondary, #171923);
      flex-shrink: 0;
    }

    :host([compact]) .thumbnail-wrapper {
      width: 240px;
      min-width: 240px;
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform var(--transition-slow, 350ms ease);
    }

    .card:hover img {
      transform: scale(1.05);
    }

    .content {
      display: flex;
      flex-direction: column;
      flex: 1;
      padding: var(--space-4, 1rem);
      gap: var(--space-2, 0.5rem);
      min-width: 0;
    }

    .title-row {
      display: flex;
      align-items: flex-start;
      gap: var(--space-2, 0.5rem);
    }

    .title {
      flex: 1;
      min-width: 0;
    }

    .title a {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      font-size: var(--font-size-base, 1rem);
      font-weight: var(--font-weight-semibold, 600);
      line-height: var(--line-height-tight, 1.25);
      color: var(--color-text-primary, #e8eaf0);
      text-decoration: none;
      transition: color var(--transition-fast, 150ms ease);
    }

    .title a:hover,
    .title a:focus {
      color: var(--color-accent-hover, #818cf8);
    }

    .title a:focus-visible {
      outline: 2px solid var(--color-accent, #6366f1);
      outline-offset: 2px;
      border-radius: 2px;
    }

    .channel {
      font-size: var(--font-size-xs, 0.75rem);
      color: var(--color-text-muted, #6b7185);
      font-weight: var(--font-weight-medium, 500);
    }

    .description {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      font-size: var(--font-size-sm, 0.875rem);
      color: var(--color-text-secondary, #9ba1b5);
      line-height: var(--line-height-normal, 1.5);
    }

    :host([compact]) .description {
      -webkit-line-clamp: 3;
    }

    .meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2, 0.5rem);
      margin-top: auto;
      padding-top: var(--space-2, 0.5rem);
    }

    .comment-count {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1, 0.25rem);
      font-size: var(--font-size-xs, 0.75rem);
      color: var(--color-text-muted, #6b7185);
      padding: var(--space-1, 0.25rem) var(--space-2, 0.5rem);
      background: var(--color-bg-secondary, #171923);
      border-radius: var(--radius-full, 9999px);
    }

    .comment-count svg {
      width: 14px;
      height: 14px;
    }

    .date {
      font-size: var(--font-size-xs, 0.75rem);
      color: var(--color-text-muted, #6b7185);
    }

    /* ── Bookmark button ── */
    .bookmark-btn {
      flex-shrink: 0;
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

    .bookmark-btn:hover {
      border-color: var(--color-bookmark, #f59e0b);
      color: var(--color-bookmark, #f59e0b);
      background: rgba(245, 158, 11, 0.08);
    }

    .bookmark-btn[aria-pressed="true"] {
      border-color: var(--color-bookmark, #f59e0b);
      color: var(--color-bookmark, #f59e0b);
      background: rgba(245, 158, 11, 0.12);
      box-shadow: 0 0 8px var(--color-bookmark-glow, rgba(245, 158, 11, 0.3));
    }

    .bookmark-btn:focus-visible {
      outline: 2px solid var(--color-accent, #6366f1);
      outline-offset: 2px;
    }

    .bookmark-btn svg {
      width: 18px;
      height: 18px;
    }

    /* ── Responsive ── */
    @media (max-width: 600px) {
      :host([compact]) .card {
        flex-direction: column;
      }
      :host([compact]) .thumbnail-wrapper {
        width: 100%;
        min-width: 0;
      }
    }
  `;

    @property({ type: Object }) video!: VideoItem;
    @property({ type: Boolean, reflect: true }) bookmarked = false;
    @property({ type: Boolean, reflect: true }) compact = false;

    private _toggleBookmark() {
        this.dispatchEvent(
            new CustomEvent('toggle-bookmark', {
                detail: { video: this.video },
                bubbles: true,
                composed: true,
            })
        );
    }

    private _formatDate(dateStr: string): string {
        try {
            return new Intl.DateTimeFormat('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            }).format(new Date(dateStr));
        } catch {
            return '';
        }
    }

    private _formatCount(n: number): string {
        if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
        if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
        return String(n);
    }

    override render() {
        if (!this.video) return nothing;
        const v = this.video;

        return html`
      <article class="card" aria-label="${v.title}">
        <div class="thumbnail-wrapper">
          <img
            src="${v.thumbnail}"
            alt=""
            loading="lazy"
            decoding="async"
            width="320"
            height="180"
          />
        </div>
        <div class="content">
          <div class="title-row">
            <div class="title">
              <a
                href="${v.url}"
                target="_blank"
                rel="noopener noreferrer"
              >${v.title}</a>
            </div>
            <button
              class="bookmark-btn"
              aria-label="${this.bookmarked ? 'Remove bookmark' : 'Add bookmark'}"
              aria-pressed="${this.bookmarked}"
              @click=${this._toggleBookmark}
            >
              ${this.bookmarked
                ? html`<svg viewBox="0 0 20 20" fill="currentColor"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z"/></svg>`
                : html`<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z"/></svg>`
            }
            </button>
          </div>
          <span class="channel">${v.channelTitle}</span>
          <p class="description">${v.description}</p>
          <div class="meta">
            <span class="comment-count" title="${v.commentCount} comments">
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2z" clip-rule="evenodd"/>
              </svg>
              ${this._formatCount(v.commentCount)}
            </span>
            <span class="date">${this._formatDate(v.publishedAt)}</span>
          </div>
        </div>
      </article>
    `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'video-card': VideoCard;
    }
}
