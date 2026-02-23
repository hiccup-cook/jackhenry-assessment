/** Cleaned video data used throughout the app */
export interface VideoItem {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  thumbnailHigh: string;
  channelTitle: string;
  publishedAt: string;
  commentCount: number;
  url: string;
}

/** YouTube Data API v3 – search.list response */
export interface YouTubeSearchResponse {
  nextPageToken?: string;
  prevPageToken?: string;
  pageInfo: {
    totalResults: number;
    resultsPerPage: number;
  };
  items: YouTubeSearchItem[];
}

export interface YouTubeSearchItem {
  id: { videoId: string };
  snippet: {
    title: string;
    description: string;
    thumbnails: {
      default: YouTubeThumbnail;
      medium: YouTubeThumbnail;
      high: YouTubeThumbnail;
    };
    channelTitle: string;
    publishedAt: string;
  };
}

export interface YouTubeThumbnail {
  url: string;
  width: number;
  height: number;
}

/** YouTube Data API v3 – videos.list response (statistics) */
export interface YouTubeVideoListResponse {
  items: {
    id: string;
    statistics: {
      viewCount: string;
      likeCount: string;
      commentCount: string;
    };
  }[];
}

export type SortOrder = 'relevance' | 'date' | 'rating';
export type ViewMode = 'grid' | 'list';
