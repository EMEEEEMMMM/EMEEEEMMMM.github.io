export interface AuthSettings {
    domain: string;
    clientId: string;
    audience: string;
}

export interface Counts {
    views: number;
    readers: number;
    likes: number;
    comments: number;
}

export interface Summary {
    stats: Record<string, Counts>;
    auth: AuthSettings | null;
    moderated: boolean;
}

export type Provider = 'auth0' | 'google-oauth2' | 'github';

export interface Member {
    id: number;
    name: string;
    admin: boolean;
    restricted: boolean;
}

export interface Profile extends Member {
    liked: boolean;
    provider: Provider;
    primary: boolean;
    linked: Provider[];
}

export type CommentStatus = 'published' | 'pending' | 'hidden';

export interface PostComment {
    id: number;
    post: string;
    title?: string;
    userId: number;
    name: string;
    author: boolean;
    body: string;
    created: number;
    status: CommentStatus;
    replyName: string | null;
    replyText: string | null;
}

export interface Results<T> {
    items: T[];
    next: number | null;
}
