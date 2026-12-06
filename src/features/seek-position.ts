type Position = { x: number; y: number };
type Bounds = { left: number; top: number; maxX: number; maxY: number };

const positionKey = 'aher.seekPosition';
const arrowOffsets = new Map<string, [number, number]>([
    ['ArrowLeft', [-12, 0]], ['ArrowRight', [12, 0]],
    ['ArrowUp', [0, -12]], ['ArrowDown', [0, 12]],
]);

function loadPosition(): Position | null {
    try {
        const saved: Partial<Position> | null = JSON.parse(localStorage.getItem(positionKey) ?? 'null');
        if (saved && typeof saved.x === 'number' && saved.x >= 0 && saved.x <= 1
            && typeof saved.y === 'number' && saved.y >= 0 && saved.y <= 1) {
            return { x: saved.x, y: saved.y };
        }
    } catch {
        // Use the default position if storage is blocked or invalid.
    }
    return null;
}

export function createSeekDragHandle(player: HTMLElement, row: HTMLDivElement): HTMLButtonElement {
    const handle = document.createElement('button');
    handle.type = 'button';
    handle.className = 'aher-seek-handle';
    handle.textContent = '⋮⋮';
    handle.title = '拖动调整位置，双击复位';
    handle.setAttribute('aria-label', '移动跳转按钮');

    let position: Position | null = null;
    function setPosition(next: Position | null): void {
        position = next;
        row.toggleAttribute('data-aher-moved', next !== null);
        if (next) {
            row.style.setProperty('--aher-seek-x', `${next.x * 100}%`);
            row.style.setProperty('--aher-seek-y', `${next.y * 100}%`);
        }
    }
    setPosition(loadPosition());

    function savePosition(): void {
        try {
            if (position) localStorage.setItem(positionKey, JSON.stringify(position));
            else localStorage.removeItem(positionKey);
        } catch {
            // The current player still uses the adjusted position.
        }
    }

    function measure(): Bounds {
        const playerBox = player.getBoundingClientRect();
        const rowBox = row.getBoundingClientRect();
        return {
            left: rowBox.left - playerBox.left,
            top: rowBox.top - playerBox.top,
            maxX: Math.max(0, playerBox.width - rowBox.width),
            maxY: Math.max(0, playerBox.height - rowBox.height),
        };
    }

    function moveBy(bounds: Bounds, dx: number, dy: number): void {
        // Matching percentage offsets and translations keep the panel inside the player on resize.
        setPosition({
            x: bounds.maxX ? Math.max(0, Math.min(1, (bounds.left + dx) / bounds.maxX)) : position?.x ?? 0,
            y: bounds.maxY ? Math.max(0, Math.min(1, (bounds.top + dy) / bounds.maxY)) : position?.y ?? 0,
        });
    }

    let drag: { id: number; x: number; y: number; bounds: Bounds; moved: boolean } | undefined;
    handle.addEventListener('pointerdown', (event) => {
        if (!event.isPrimary || event.button !== 0 || drag) return;
        event.stopPropagation();
        handle.setPointerCapture(event.pointerId);
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, bounds: measure(), moved: false };
    });
    handle.addEventListener('pointermove', (event) => {
        if (!drag || drag.id !== event.pointerId) return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < 4) return;
        drag.moved = true;
        moveBy(drag.bounds, dx, dy);
    });

    const finishDrag = (event: PointerEvent) => {
        if (!drag || drag.id !== event.pointerId) return;
        if (drag.moved) savePosition();
        drag = undefined;
    };
    handle.addEventListener('pointerup', finishDrag);
    handle.addEventListener('pointercancel', finishDrag);
    handle.addEventListener('lostpointercapture', finishDrag);
    handle.addEventListener('click', (event) => event.stopPropagation());
    handle.addEventListener('dblclick', (event) => {
        event.stopPropagation();
        setPosition(null);
        savePosition();
    });

    handle.addEventListener('keydown', (event) => {
        const offset = arrowOffsets.get(event.key);
        if (!offset && event.key !== 'Home') return;
        event.preventDefault();
        event.stopPropagation();
        if (offset) moveBy(measure(), ...offset);
        else setPosition(null);
        savePosition();
    });

    return handle;
}
