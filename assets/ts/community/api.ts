export const settings = document.querySelector<HTMLScriptElement>('#community')!.dataset;
export const post = settings.post || '';

export class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message);
    }
}

export async function request<T>(path: string, method = 'GET', data?: object, token?: string): Promise<T> {
    const headers = new Headers();
    if (data) headers.set('Content-Type', 'application/json');
    if (token) headers.set('Authorization', `Bearer ${token}`);
    let response: Response;
    try {
        response = await fetch(`${settings.api}/v1/${path}`, {
            method, headers, body: JSON.stringify(data), credentials: 'omit',
            redirect: 'error', signal: AbortSignal.timeout(12000),
        });
    } catch {
        throw new ApiError(0, 'Could not reach the blog. Check your connection and try again.');
    }
    const value = await response.json().catch(() => null);
    if (!response.ok || !value) {
        throw new ApiError(response.status, value?.error || 'The service is unavailable. Please try again.');
    }
    return value;
}
