// ==UserScript==
// @name         Aher · MissAV 页面增强
// @namespace    https://github.com/gaolujie1989/aher
// @version      0.1.0
// @description  在不同窗口宽度下提供前进或后退 1、5 分钟的按钮，完整显示视频列表标题。
// @match        https://*.missav.ai/*
// @run-at       document-end
// @grant        none
// @noframes
// ==/UserScript==

(() => {
    'use strict';

    const style = document.createElement('style');
    style.textContent = `
        .thumbnail .truncate:has(> a[href]),
        .my-2.text-sm.text-nord4.truncate:has(> a[href]),
        .max-h-14.overflow-y-hidden:has(a[x-text="item.full_title"]),
        a[x-text="item.full_title"] {
            white-space: normal !important;
            overflow: visible !important;
            text-overflow: clip !important;
            overflow-wrap: anywhere;
            max-height: none !important;
            -webkit-line-clamp: unset !important;
        }

        .plyr__controls > .aher-seek:not([hidden]) {
            position: absolute;
            inset-inline: 0;
            bottom: 100%;
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 4px;
            padding: 4px;
            pointer-events: none;
        }

        .aher-seek > button {
            min-height: 32px;
            padding: 4px 8px;
            background: rgb(20 20 20 / 85%);
            color: #fff;
            font: inherit;
            font-size: 13px;
            white-space: nowrap;
            pointer-events: auto;
        }

        .aher-seek[hidden], .aher-seek > button[hidden] {
            display: none !important;
        }
    `;
    document.head.append(style);

    const steps = [-300, -60, 60, 300];

    function nativeStep(button) {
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

    function addSeekButtons(controls, player) {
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
            button.textContent = `${seconds < 0 ? '−' : '+'}${minutes} 分钟`;
            button.setAttribute('aria-label', `${seconds < 0 ? '后退' : '前进'} ${minutes} 分钟`);
            button.addEventListener('click', (event) => {
                event.stopPropagation();
                const video = player.querySelector('video');
                if (!video || !Number.isFinite(video.duration)) return;
                video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + seconds));
            });
            row.append(button);
        }
        controls.prepend(row);
        return row;
    }

    function updatePlayers() {
        for (const controls of document.querySelectorAll('.plyr .plyr__controls')) {
            const player = controls.closest('.plyr');
            if (!player.querySelector('video')) continue;

            const row = controls.querySelector(':scope > .aher-seek') || addSeekButtons(controls, player);
            const visibleNativeSteps = new Set();
            for (const button of controls.querySelectorAll('button:not([data-aher-step])')) {
                const step = nativeStep(button);
                if (step && button.getClientRects().length && getComputedStyle(button).visibility === 'visible') {
                    visibleNativeSteps.add(step);
                }
            }
            for (const button of row.children) {
                button.hidden = visibleNativeSteps.has(Number(button.dataset.aherStep));
            }
            row.hidden = Array.from(row.children).every((button) => button.hidden);
        }
    }

    let updatePending = false;
    function scheduleUpdate() {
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
})();
