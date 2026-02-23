import type {
    VideoItem,
    YouTubeSearchResponse,
    YouTubeVideoListResponse,
    SortOrder,
} from '../types/youtube.js';

const API_BASE = 'https://www.googleapis.com/youtube/v3';
const MAX_RESULTS = 12;

/**
 * YouTube Data API v3 client.
 *
 * Features:
 * - AbortController integration (new searches cancel in-flight requests)
 * - Request deduplication for concurrent identical calls
 * - Batch statistics fetching (up to 50 IDs per call)
 */
class YouTubeApiService {
    private _apiKey = '';
    private _abortController: AbortController | null = null;
    private _inflightSearches = new Map<string, Promise<{ videos: VideoItem[]; nextPageToken?: string }>>();

    get apiKey(): string {
        if (!this._apiKey) {
            this._apiKey = localStorage.getItem('yt-api-key') ?? '';
        }
        return this._apiKey;
    }

    setApiKey(key: string) {
        this._apiKey = key;
        localStorage.setItem('yt-api-key', key);
    }

    hasApiKey(): boolean {
        return this.apiKey.length > 0;
    }

    /**
     * Search YouTube videos.
     * Cancels any in-flight search request automatically.
     */
    async search(
        query: string,
        order: SortOrder = 'relevance',
        pageToken?: string
    ): Promise<{ videos: VideoItem[]; nextPageToken?: string }> {
        if (!query.trim()) return { videos: [] };

        const cacheKey = `${query}|${order}|${pageToken ?? ''}`;

        // Deduplicate concurrent identical requests
        const inflight = this._inflightSearches.get(cacheKey);
        if (inflight) return inflight;

        // Cancel previous search
        this._abortController?.abort();
        this._abortController = new AbortController();
        const { signal } = this._abortController;

        const promise = this._doSearch(query, order, pageToken, signal);
        this._inflightSearches.set(cacheKey, promise);

        try {
            return await promise;
        } finally {
            this._inflightSearches.delete(cacheKey);
        }
    }

    private async _doSearch(
        query: string,
        order: SortOrder,
        pageToken: string | undefined,
        signal: AbortSignal
    ): Promise<{ videos: VideoItem[]; nextPageToken?: string }> {
        const params = new URLSearchParams({
            part: 'snippet',
            q: query,
            type: 'video',
            maxResults: String(MAX_RESULTS),
            order,
            key: this.apiKey,
        });
        if (pageToken) params.set('pageToken', pageToken);

        const res = await fetch(`${API_BASE}/search?${params}`, { signal });
        if (!res.ok) {
            const errorBody = await res.json().catch(() => ({}));
            throw new Error(
                (errorBody as { error?: { message?: string } }).error?.message ??
                `YouTube API error: ${res.status}`
            );
        }

        const data: YouTubeSearchResponse = await res.json();
        const videoIds = data.items.map((item) => item.id.videoId);

        // Fetch comment counts in parallel
        const statsMap = videoIds.length > 0 ? await this._fetchStatistics(videoIds, signal) : {};

        const videos: VideoItem[] = data.items.map((item) => ({
            id: item.id.videoId,
            title: item.snippet.title,
            description: item.snippet.description,
            thumbnail: item.snippet.thumbnails.medium.url,
            thumbnailHigh: item.snippet.thumbnails.high.url,
            channelTitle: item.snippet.channelTitle,
            publishedAt: item.snippet.publishedAt,
            commentCount: statsMap[item.id.videoId] ?? 0,
            url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
        }));

        return { videos, nextPageToken: data.nextPageToken };
    }

    /**
     * Fetch statistics (comment counts) for a batch of video IDs.
     * YouTube API supports up to 50 IDs per call.
     */
    private async _fetchStatistics(
        videoIds: string[],
        signal: AbortSignal
    ): Promise<Record<string, number>> {
        const batches: string[][] = [];
        for (let i = 0; i < videoIds.length; i += 50) {
            batches.push(videoIds.slice(i, i + 50));
        }

        const results: Record<string, number> = {};

        await Promise.all(
            batches.map(async (batch) => {
                const params = new URLSearchParams({
                    part: 'statistics',
                    id: batch.join(','),
                    key: this.apiKey,
                });

                const res = await fetch(`${API_BASE}/videos?${params}`, { signal });
                if (!res.ok) return; // Gracefully degrade if stats fail

                const data: YouTubeVideoListResponse = await res.json();
                for (const item of data.items) {
                    results[item.id] = parseInt(item.statistics.commentCount ?? '0', 10);
                }
            })
        );

        return results;
    }
}

export const youtubeApi = new YouTubeApiService();
