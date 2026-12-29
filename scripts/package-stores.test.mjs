import { existsSync, readFileSync } from 'fs';
import { describe, it, expect } from 'vitest';
import { STORE_FILES, toFirefox } from './package-stores.mjs';

describe('toFirefox', () => {
    it('swaps the side panel for a sidebar, the worker for a background script, and adds the listing id', () => {
        const m = { permissions: ['storage', 'sidePanel'], side_panel: { default_path: 'sidepanel.html' }, background: { service_worker: 'background.js' }, icons: { 16: 'i.png' } };
        const f = toFirefox(m);
        expect(f.permissions).toEqual(['storage']);
        expect(f.side_panel).toBeUndefined();
        expect(f.sidebar_action.default_panel).toBe('sidepanel.html');
        expect(f.background).toEqual({ scripts: ['background.js'], type: 'module' });
        expect(f.browser_specific_settings.gecko.id).toBe('meterx@ajithakdev');
        expect(m.side_panel).toBeDefined(); // the input is not changed
    });

    it('preserves declared keyboard shortcut commands', () => {
        const manifest = JSON.parse(readFileSync(new URL('../apps/extension/static/manifest.json', import.meta.url), 'utf8'));
        const f = toFirefox(manifest);
        expect(f.commands).toEqual(manifest.commands);
    });
});

describe('extension manifest commands', () => {
    it('declares _execute_action and run-test shortcuts wired to the background listener (#21)', () => {
        const manifest = JSON.parse(readFileSync(new URL('../apps/extension/static/manifest.json', import.meta.url), 'utf8'));
        expect(manifest.commands?._execute_action?.suggested_key?.default).toBeTruthy();
        expect(manifest.commands?._execute_action?.description).toBeTruthy();
        expect(manifest.commands?.['run-test']?.suggested_key?.default).toBeTruthy();
        expect(manifest.commands?.['run-test']?.description).toBeTruthy();

        const bg = readFileSync(new URL('../apps/extension/src/background/index.ts', import.meta.url), 'utf8');
        expect(bg).toContain("command === 'run-test'");
    });
});

describe('STORE_FILES', () => {
    it('lists only images that exist in brand/png', () => {
        const images = Object.values(STORE_FILES).flat().filter(f => f.endsWith('.png'));
        expect(images.filter(f => !existsSync(new URL(`../brand/png/${f}`, import.meta.url)))).toEqual([]);
    });
});
