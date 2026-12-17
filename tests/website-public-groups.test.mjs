import assert from 'node:assert/strict';
import test from 'node:test';
import {hasPublicGroupConditions, hasPublicGroupGeo, normalizePublicRuleGroups} from '../src/pages/assets/website-drawer/utils.ts';

test('normalizes IP rules independently within each group without changing condition relationships', () => {
    const groups = [
        {name: 'office', ip: '10.0.0.1, 10.0.0.2;\r\n192.0.2.0/24', ipSetIds: ['office'], pathWhitelist: ['/api/*']},
        {pathWhitelist: ['/health']},
    ];
    const result = normalizePublicRuleGroups(groups);
    assert.equal(result.length, 2);
    assert.equal(result[0].ip, '10.0.0.1\n10.0.0.2\n192.0.2.0/24');
    assert.deepEqual(result[0].pathWhitelist, ['/api/*']);
    assert.deepEqual(result[0].ipSetIds, ['office']);
    assert.deepEqual(result[1].pathWhitelist, ['/health']);
    assert.equal(groups[0].ip, '10.0.0.1, 10.0.0.2;\r\n192.0.2.0/24');
});

test('rejects groups with only a name or blank conditions', () => {
    for (const group of [{}, {name: 'empty'}, {ip: '  '}, {countries: [' ']}, {headerWhitelist: ['', ' ']}, {pathWhitelist: ['']}]) {
        assert.equal(hasPublicGroupConditions(group), false);
    }
    for (const group of [{ip: '10.0.0.1'}, {ipSetIds: ['office']}, {countries: ['China']}, {provinces: ['Guangdong']}, {cities: ['Shenzhen']}, {headerWhitelist: ['X-Service']}, {pathWhitelist: ['/health']}]) {
        assert.equal(hasPublicGroupConditions(group), true);
    }
});

test('retains empty groups for form validation and supports intentionally empty rule lists', () => {
    assert.deepEqual(normalizePublicRuleGroups(), []);
    assert.deepEqual(normalizePublicRuleGroups([]), []);
    assert.equal(normalizePublicRuleGroups([{}]).length, 1);
    assert.equal(hasPublicGroupConditions(normalizePublicRuleGroups([{}])[0]), false);
    assert.equal(hasPublicGroupGeo({countries: ['China']}), true);
    assert.equal(hasPublicGroupGeo({countries: [' '], pathWhitelist: ['/health']}), false);
});
