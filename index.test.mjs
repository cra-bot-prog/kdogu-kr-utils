import test from 'node:test';
import assert from 'node:assert/strict';
import { formatKoreanMoney, validateBusinessNumber } from './index.ts';

test('validateBusinessNumber validates valid 10-digit checksum and rejects typo', () => {
  // Known valid example format (Samsung Electronics HQ: 124-81-00998)
  const valid = validateBusinessNumber('124-81-00998');
  assert.equal(valid.isValidFormat, true);
  assert.equal(valid.isValidChecksum, true);
  assert.equal(valid.formatted, '124-81-00998');

  const invalid = validateBusinessNumber('124-81-00997');
  assert.equal(invalid.isValidFormat, true);
  assert.equal(invalid.isValidChecksum, false);
  assert.equal(invalid.expectedCheckDigit, 8);
  assert.equal(invalid.actualCheckDigit, 7);
});

test('validateBusinessNumber handles short/empty input safely', () => {
  const short = validateBusinessNumber('12345');
  assert.equal(short.isValidFormat, false);
  assert.equal(short.isValidChecksum, false);
});

test('formatKoreanMoney converts zero and standard amounts', () => {
  assert.equal(formatKoreanMoney(0).koreanFormal, '일금 영원정');
  const m = formatKoreanMoney(217_391_304);
  assert.equal(m.numericFormatted, '217,391,304원');
  assert.equal(m.koreanFormal, '일금 이억일천칠백삼십구만일천삼백사원정');
  assert.equal(m.isOverflow, false);
});

test('formatKoreanMoney handles overflow safely', () => {
  const over = formatKoreanMoney(10_000_000_000_000_000);
  assert.equal(over.isOverflow, true);
});
