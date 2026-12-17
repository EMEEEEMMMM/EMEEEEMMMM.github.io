import { ApiError } from './api';

export function byId<T extends HTMLElement = HTMLElement>(id: string) {
    return document.getElementById(id) as T;
}

export function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

export function button(text: string, click: (button: HTMLButtonElement) => void) {
    const el = element('button', 'community-link', text);
    el.type = 'button';
    el.onclick = () => click(el);
    return el;
}

export function message(error: unknown) {
    return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
}

export async function busy(button: HTMLButtonElement, label: string, feedback: HTMLElement, work: () => Promise<void>) {
    if (button.disabled) return;
    const text = button.querySelector<HTMLElement>('[data-label]') || button;
    const original = text.textContent;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    text.textContent = label;
    feedback.textContent = '';
    try {
        await work();
    } catch (error) {
        feedback.textContent = message(error);
    } finally {
        if (text.textContent === label) text.textContent = original;
        button.removeAttribute('aria-busy');
        button.disabled = false;
    }
}

export function validateField(input: HTMLInputElement | HTMLTextAreaElement, error: HTMLElement,
    validate: (value: string) => string) {
    function check() {
        const issue = validate(input.value.trim());
        error.textContent = issue;
        input.setAttribute('aria-invalid', String(!!issue));
        return !issue;
    }
    input.onblur = check;
    input.addEventListener('input', () => {
        if (input.hasAttribute('aria-invalid') || error.textContent) check();
    });
    return () => {
        const valid = check();
        if (!valid) input.focus();
        return valid;
    };
}

export function confirmAction(title: string, details: string, verb: string): Promise<boolean> {
    const dialog = byId<HTMLDialogElement>('confirm-dialog');
    byId('confirm-title').textContent = title;
    byId('confirm-details').textContent = details;
    byId('confirm-action').textContent = verb;
    dialog.returnValue = 'cancel';
    return new Promise(resolve => {
        dialog.onclose = () => resolve(dialog.returnValue === 'confirm');
        dialog.showModal();
    });
}

for (const button of document.querySelectorAll<HTMLButtonElement>('.community-ui .close-dialog')) {
    button.onclick = () => button.closest('dialog')!.close();
}
