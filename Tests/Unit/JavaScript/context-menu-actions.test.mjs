import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../../../Resources/Public/JavaScript/context-menu-actions.js', import.meta.url), 'utf8');
const { default: actions } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

const attributes = {
    label_success_head: 'Success',
    label_success_sub: 'Extracted',
    label_error_head: 'Error',
    label_error_sub: 'Request failed',
};

function setup(t, fetchResponse) {
    const calls = [];
    globalThis.window = { location: { href: 'https://example.test/typo3/' } };
    globalThis.TYPO3 = { settings: { ajaxUrls: { vibi_unpack_contextmenu_unzip: '/typo3/file/unzip?token=abc' } } };
    globalThis.top = {
        TYPO3: {
            Backend: { ContentContainer: { refresh: () => calls.push('refresh') } },
            Notification: {
                success: (...args) => calls.push(['success', ...args]),
                error: (...args) => calls.push(['error', ...args]),
            },
        },
        document: { dispatchEvent: (event) => calls.push(event.type) },
    };
    t.mock.method(globalThis, 'fetch', fetchResponse);
    t.mock.method(console, 'error', () => {});
    return calls;
}

test('unzip sends the file identifier and displays the supplied success labels', async (t) => {
    const calls = setup(t, async (url) => {
        assert.equal(url.searchParams.get('token'), 'abc');
        assert.equal(url.searchParams.get('file'), '1:/folder/test & archive.zip');
        return new Response('');
    });

    await actions.unzipFile('sys_file', '1:/folder/test & archive.zip', attributes);

    assert.deepEqual(calls, ['refresh', 'typo3:filestoragetree:refresh', ['success', 'Success', 'Extracted', 5]]);
});

test('server-side extraction errors refresh the existing flash message without reporting success', async (t) => {
    const calls = setup(t, async () => new Response('ERROR'));

    await actions.unzipFile('sys_file', '1:/test.zip', attributes);

    assert.deepEqual(calls, ['refresh', 'typo3:filestoragetree:refresh']);
});

test('failed and unsuccessful requests report an error instead of success', async (t) => {
    for (const fetchResponse of [
        async () => new Response('', { status: 500 }),
        async () => new Response('<!DOCTYPE html>'),
        async () => { throw new Error('Network error'); },
    ]) {
        await t.test('request failure', async (t) => {
            const calls = setup(t, fetchResponse);

            await actions.unzipFile('sys_file', '1:/test.zip', attributes);

            assert.deepEqual(calls, [['error', 'Error', 'Request failed']]);
        });
    }
});

test('ignores context-menu actions for other tables', async (t) => {
    const calls = setup(t, async () => { throw new Error('Unexpected request'); });

    await actions.unzipFile('pages', '1', attributes);

    assert.deepEqual(calls, []);
});
