import type { Account } from './account';
import { commentView, deleteButton } from './discussion';
import type { Member, PostComment, Results } from './types';
import { busy, button, byId, confirmAction, element, message } from './ui';

export function setupManagement(account: Account, refresh: () => void) {
    if (!account.profile?.admin) return;
    const dialog = byId<HTMLDialogElement>('manage-dialog');
    const filter = byId<HTMLSelectElement>('manage-filter');
    const list = byId('manage-list');
    const error = byId('manage-error');
    const status = byId('manage-message');
    const more = byId<HTMLButtonElement>('more-items');
    let loading = 0;

    function comment(item: PostComment) {
        const entry = commentView(item, true);
        const path = element('a', 'comment-source', item.title || item.post);
        path.href = `${item.post}#comments`;
        path.onclick = () => dialog.close();
        entry.prepend(path);
        const controls = element('div', 'community-actions');
        const change = (to: 'hidden' | 'published') =>
            button(to === 'hidden' ? 'Hide' : 'Publish', btn => busy(btn, 'Saving…', error, async () => {
                await account.api(`admin/comments/${item.id}`, 'PATCH', { status: to });
                refresh();
                await load();
            }));
        if (item.status !== 'published') controls.append(change('published'));
        if (item.status !== 'hidden') controls.append(change('hidden'));
        controls.append(deleteButton(item, account, error, () => { refresh(); void load(); }));
        entry.append(controls);
        return entry;
    }

    function member(item: Member) {
        const entry = element('div', 'community-row reader-entry');
        const name = element('strong', '', item.name);
        name.append(element('span', 'community-note', ` #${item.id}`));
        entry.append(name);
        if (item.admin) {
            entry.append(element('span', 'author-mark', 'Author'));
        } else {
            const restrict = !item.restricted;
            const action = restrict ? 'Restrict' : 'Restore';
            entry.append(button(action, async btn => {
                if (restrict && !await confirmAction(`Restrict ${item.name}?`,
                    'This reader will no longer be able to like or comment. Existing posts will stay visible.', action)) return;
                await busy(btn, 'Saving…', error, async () => {
                    await account.api(`admin/members/${item.id}`, 'PATCH', { restricted: restrict });
                    entry.replaceWith(member({ ...item, restricted: restrict }));
                    status.textContent = `${item.name} now has ${restrict ? 'read-only' : 'full'} access.`;
                });
            }));
        }
        return entry;
    }

    async function load(before?: number) {
        const current = ++loading;
        const users = filter.value === 'members';
        const query = new URLSearchParams();
        if (!users) query.set('status', filter.value);
        if (before) query.set('before', String(before));
        more.hidden = true;
        error.textContent = '';
        status.textContent = 'Loading…';
        if (!before) list.replaceChildren();
        try {
            const result = await account.api<Results<Member | PostComment>>(`admin/${users ? 'members' : 'comments'}?${query}`);
            if (loading !== current) return;
            list.append(...result.items.map(item => 'post' in item ? comment(item) : member(item)));
            status.textContent = list.childElementCount ? '' : 'No matching entries.';
            more.hidden = !result.next;
            more.textContent = 'Show more';
            more.onclick = () => load(result.next!);
        } catch (err) {
            if (loading !== current) return;
            status.textContent = '';
            error.textContent = message(err);
            more.hidden = false;
            more.textContent = 'Retry';
            more.onclick = () => load(before);
        }
    }

    filter.onchange = () => load();
    byId('manage-blog').onclick = () => {
        byId<HTMLDialogElement>('account-dialog').close();
        filter.value = account.moderated ? 'pending' : 'published';
        dialog.showModal();
        void load();
    };
}
