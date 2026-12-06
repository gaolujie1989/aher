import { createSeekDragHandle } from './seek-position';

const steps = [-300, -60, -10, 10, 60, 300];

function nativeStep(button: HTMLButtonElement): number {
    const label = [button.getAttribute('aria-label'), button.title, button.textContent]
        .join(' ').toLowerCase();
    const interval = label.match(/\b(300|60|10|5|1)\s*(分钟|分鐘|分|秒|min(?:ute)?s?\b|m\b|sec(?:ond)?s?\b|s\b)/);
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
    row.append(createSeekDragHandle(player, row));

    for (const seconds of steps) {
        const button = document.createElement('button');
        const secondsStep = Math.abs(seconds) < 60;
        const amount = Math.abs(seconds) / (secondsStep ? 1 : 60);
        button.type = 'button';
        button.dataset.aherStep = String(seconds);
        button.textContent = `${seconds < 0 ? '−' : '+'}${amount}${secondsStep ? 's' : '分'}`;
        button.title = `${seconds < 0 ? '后退' : '前进'} ${amount} ${secondsStep ? '秒' : '分钟'}`;
        button.setAttribute('aria-label', button.title);
        const seek = () => {
            const video = player.querySelector('video');
            if (!video || !Number.isFinite(video.duration)) return;
            video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + seconds));
        };
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            seek();
        });

        let tapStart: Touch | undefined;
        button.addEventListener('touchstart', (event) => {
            tapStart = event.touches.length === 1 ? event.changedTouches[0] : undefined;
        }, { passive: true });
        button.addEventListener('touchend', (event) => {
            const start = tapStart;
            const end = event.changedTouches[0];
            tapStart = undefined;
            if (!start || !end || !event.cancelable || event.touches.length || start.identifier !== end.identifier
                || Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) > 8
                || document.elementFromPoint(end.clientX, end.clientY) !== button) return;

            // Handle a tap directly because a preceding drag can suppress the synthesized click.
            event.preventDefault();
            event.stopPropagation();
            seek();
        }, { passive: false });
        row.append(button);
    }
    return row;
}

function placeAboveControls(row: HTMLDivElement, controls: HTMLElement): void {
    // Keep the last measured height if the player hides the controls with display: none.
    if (controls.offsetHeight > 0) {
        row.style.setProperty('--aher-controls-height', `${controls.offsetHeight}px`);
    }
}

export function startSeekControls(): void {
    const observedControls = new Map<Element, HTMLDivElement>();
    const resizeObserver = new ResizeObserver((entries) => {
        for (const { target } of entries) {
            const row = observedControls.get(target);
            if (row && target instanceof HTMLElement) placeAboveControls(row, target);
        }
    });

    function updatePlayers(): void {
        for (const controls of observedControls.keys()) {
            if (!controls.isConnected || !controls.matches('.plyr__controls')) {
                resizeObserver.unobserve(controls);
                observedControls.delete(controls);
            }
        }

        for (const player of document.querySelectorAll<HTMLElement>('.plyr')) {
            if (!player.querySelector('video')) continue;

            // Plyr hides the control bar during playback, so the floating buttons are its sibling.
            const row = player.querySelector<HTMLDivElement>(':scope > .aher-seek') || createSeekButtons(player);
            if (!row.parentElement) player.append(row);

            const controls = player.querySelector<HTMLElement>('.plyr__controls');
            if (!controls) continue;
            if (observedControls.get(controls) !== row) {
                observedControls.set(controls, row);
                placeAboveControls(row, controls);
                resizeObserver.observe(controls, { box: 'border-box' });
            }

            for (const button of controls.querySelectorAll('button')) {
                button.toggleAttribute('data-aher-native-seek', steps.includes(nativeStep(button)));
            }
        }
    }

    let updatePending = false;
    function scheduleUpdate(): void {
        if (updatePending) return;
        updatePending = true;
        requestAnimationFrame(() => {
            updatePending = false;
            updatePlayers();
        });
    }

    new MutationObserver((mutations) => {
        if (mutations.some(({ type, target }) => type === 'childList' || (
            target instanceof HTMLElement && (target.matches('.plyr, .plyr__controls') || observedControls.has(target))
        ))) scheduleUpdate();
    }).observe(document.documentElement, { childList: true, subtree: true, attributeFilter: ['class'] });
    updatePlayers();
}
