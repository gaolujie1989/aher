const preferenceKey = 'aher.fullTitles';
const expandedAttribute = 'data-aher-full-titles';

export function startTitleToggle(): void {
    const root = document.documentElement;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'aher-title-toggle';

    function showFullTitles(expanded: boolean): void {
        root.toggleAttribute(expandedAttribute, expanded);
        button.textContent = expanded ? '恢复标题省略' : '展开全部标题';
    }

    let expanded = false;
    try {
        expanded = localStorage.getItem(preferenceKey) === '1';
    } catch {
        // The toggle still works for the current page when storage is unavailable.
    }
    showFullTitles(expanded);

    button.addEventListener('click', () => {
        const next = !root.hasAttribute(expandedAttribute);
        showFullTitles(next);
        try {
            localStorage.setItem(preferenceKey, next ? '1' : '0');
        } catch {
            // The current page already reflects the new setting.
        }
    });

    window.addEventListener('storage', (event) => {
        if (event.key === preferenceKey) showFullTitles(event.newValue === '1');
    });

    document.body.append(button);
}
