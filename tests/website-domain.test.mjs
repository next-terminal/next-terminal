import assert from 'node:assert/strict';
import test from 'node:test';
import {isValidWebsiteDomain} from '../src/utils/website-domain.ts';

test('accepts website domains supported by the backend', () => {
    for (const domain of [
        'example.com', '*.example.com', '*.team.example.com',
        '例子.中国', '*.例子.中国', 'xn--fsqu00a.xn--fiqs8s',
        ' EXAMPLE.COM. ', 'localhost', 'intranet',
        `${'a'.repeat(63)}.example.com`,
    ]) {
        assert.equal(isValidWebsiteDomain(domain), true, domain);
    }
});

test('rejects URLs, invalid wildcards, malformed IDNs and DNS length violations', () => {
    for (const domain of [
        '', ' ', 'https://example.com', 'example.com:443', 'example.com/path',
        'user@example.com', 'example.com?foo', 'example.com#bar',
        'foo.*.com', '*example.com', '*.*.com', '*.com', '*.127.0.0.1',
        'a..com', 'example.com..', '-a.com', 'a-.com', 'a_.com', 'a b.com',
        'xn--.com', '\u200d.example.com', `${'a'.repeat(64)}.com`,
        `${'a'.repeat(63)}.${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(62)}`,
        `${'中'.repeat(58)}.com`,
    ]) {
        assert.equal(isValidWebsiteDomain(domain), false, domain);
    }
});


test('rejects IP addresses including normalized and wildcard forms', () => {
    for (const domain of [
        '127.0.0.1', '192.168.1.1', '0.0.0.0', '255.255.255.255',
        ' 127.0.0.1 ', '127.0.0.1.', '１２７.０.０.１',
        '::1', '2001:db8::1', '[::1]', '::ffff:127.0.0.1',
        '*.127.0.0.1', '*.192.168.1.1', '*.::1',
    ]) {
        assert.equal(isValidWebsiteDomain(domain), false, domain);
    }
});
