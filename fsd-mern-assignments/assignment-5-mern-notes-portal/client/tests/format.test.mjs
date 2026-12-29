import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatBytes,
  formatDate,
  formatNumber
} from '../src/utils/format.js';

test('formatBytes returns 0 KB for missing or invalid values', () => {
  assert.equal(formatBytes(), '0 KB');
  assert.equal(formatBytes(0), '0 KB');
  assert.equal(formatBytes(-10), '0 KB');
  assert.equal(formatBytes('not-a-number'), '0 KB');
});

test('formatBytes formats bytes, kilobytes and megabytes', () => {
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(1024), '1.0 KB');
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(formatBytes(10 * 1024), '10 KB');
  assert.equal(formatBytes(5 * 1024 * 1024), '5.0 MB');
});

test('formatDate formats valid dates and ignores invalid input', () => {
  assert.equal(formatDate(''), '');
  assert.equal(formatDate('not-a-date'), '');
  assert.equal(formatDate(null), '');
  assert.equal(formatDate(new Date(2026, 11, 29, 12, 0, 0)), '29 Dec 2026');
});

test('formatNumber handles numbers and invalid values', () => {
  assert.equal(formatNumber(), '0');
  assert.equal(formatNumber(null), '0');
  assert.equal(formatNumber('abc'), '0');
  assert.equal(formatNumber(1234), '1,234');
  assert.equal(formatNumber(1234567), '12,34,567');
});
