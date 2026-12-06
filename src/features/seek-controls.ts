const steps = [-300, -60, 60, 300];

function nativeStep(button: HTMLButtonElement): number {
    const label = [button.getAttribute('aria-label'), button.title, button.textContent]
        .join(' ').toLowerCase();
    const interval = label.match(/\b(300|60|5|1)\s*(分钟|分鐘|分|秒|min(?:ute)?s?\b|m\b|sec(?:ond)?s?\b|s\b)/);
    if (!interval) return 0;

    const [, amount, unit] = interval;
    const seconds = Number(amount) * (/^(?:秒|s)/.test(unit) ? 1 : 60);
    const action = button.dataset.plyr || '';
    if (action === 'rewind' || /[-−]\s*\d|rewind|back|后退|後退|倒退/.test(label)) return -seconds;
    if (action === 'fast-forward' || /\+\s*\d|forward|快进|快進|前进|前進/.test(label)) return seconds;
    return 0;
}

function createSeekButtons(player: HTMLElement): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'aher-seek';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', '播放进度跳转');

    for (const seconds of steps) {
        const button = document.createElement('button');
        const minutes = Math.abs(seconds) / 60;
        button.type = 'button';
        button.className = 'plyr__control';
        button.dataset.aherStep = String(seconds);
        button.textContent = `${seconds < 0 ? '−' : '+'}${minutes}分`;
        button.title = `${seconds < 0 ? '后退' : '前进'} ${minutes} 分钟`;
        button.setAttribute('aria-label', button.title);
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            const video = player.querySelector('video');
            if (!video || !Number.isFinite(video.duration)) return;
            video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + seconds));
        });
        row.append(button);
    }
    return row;
}

function updatePlayers(): void {
    for (const controls of document.querySelectorAll('.plyr .plyr__controls')) {
        const player = controls.closest<HTMLElement>('.plyr');
        if (!player?.querySelector('video')) continue;

        const row = controls.querySelector<HTMLDivElement>(':scope > .aher-seek') || createSeekButtons(player);
        const progress = controls.querySelector(':scope > .plyr__progress__container');
        if (progress && progress.nextElementSibling !== row) {
            progress.after(row);
        } else if (!row.parentElement) {
            controls.append(row);
        }
        const visibleNativeSteps = new Set<number>();
        for (const button of controls.querySelectorAll<HTMLButtonElement>('button:not([data-aher-step])')) {
            const step = nativeStep(button);
            if (step && button.getClientRects().length && getComputedStyle(button).visibility === 'visible') {
                visibleNativeSteps.add(step);
            }
        }
        const buttons = row.querySelectorAll('button');
        for (const button of buttons) {
            button.hidden = visibleNativeSteps.has(Number(button.dataset.aherStep));
        }
        row.hidden = Array.from(buttons).every((button) => button.hidden);
    }
}

export function startSeekControls(): void {
    let updatePending = false;
    function scheduleUpdate(): void {
        if (updatePending) return;
        updatePending = true;
        requestAnimationFrame(() => {
            updatePending = false;
            updatePlayers();
        });
    }

    new MutationObserver(scheduleUpdate).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', scheduleUpdate);
    document.addEventListener('fullscreenchange', scheduleUpdate);
    updatePlayers();
}
