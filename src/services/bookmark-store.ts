import type { VideoItem } from '../types/youtube.js';

const STORAGE_KEY = 'yt-bookmarks';

export class BookmarkChangedEvent extends Event {
    static readonly eventName = 'bookmark-changed' as const;
    constructor() {
        super(BookmarkChangedEvent.eventName, { bubbles: true, composed: true });
    }
}

/**
 * Bookmark persistence service backed by localStorage.
 * Dispatches `bookmark-changed` events on window so any component can react.
 */
class BookmarkStoreService {
    private _cache: Map<string, VideoItem> | null = null;

    private _load(): Map<string, VideoItem> {
        if (this._cache) return this._cache;
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const arr: VideoItem[] = raw ? JSON.parse(raw) : [];
            this._cache = new Map(arr.map((v) => [v.id, v]));
        } catch {
            this._cache = new Map();
        }
        return this._cache;
    }

    private _persist() {
        const map = this._load();
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...map.values()]));
        window.dispatchEvent(new BookmarkChangedEvent());
    }

    getAll(): VideoItem[] {
        return [...this._load().values()];
    }

    has(videoId: string): boolean {
        return this._load().has(videoId);
    }

    add(video: VideoItem) {
        this._load().set(video.id, video);
        this._persist();
    }

    remove(videoId: string) {
        this._load().delete(videoId);
        this._persist();
    }

    toggle(video: VideoItem): boolean {
        if (this.has(video.id)) {
            this.remove(video.id);
            return false;
        }
        this.add(video);
        return true;
    }

    get count(): number {
        return this._load().size;
    }
}

export const bookmarkStore = new BookmarkStoreService();
