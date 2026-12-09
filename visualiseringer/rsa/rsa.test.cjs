const { test } = require('node:test');
const assert = require('node:assert/strict');
const RsaDemo = require('./rsa.js');
const { keySets, WRONG_D, MESSAGE, generateKeys, encryptText, decryptText, trialDivision, modPow, modPowSteps } = RsaDemo;

// Facit fra MainRsa.java (små primtal).
const JAVA_CIPHER = [14043, 17970, 25157, 21011, 4791, 7809, 6737, 21011, 25157, 7809, 13220, 18657, 1619, 21011, 18612, 7809, 7900, 2865, 9842, 7809, 18790, 2870];
const JAVA_WRONG = '⥛ኟۮ坳ഺ↫ᆑ坳ۮ↫㖕㮖Ŋ坳ㆌ↫᳠䷟㳇↫䒽ӳ';

const keysFor = mode => generateKeys(keySets[mode].p, keySets[mode].q, keySets[mode].e);

test('små primtal: samme nøgler som Java', () => {
  const keys = keysFor('small');
  assert.deepEqual([keys.n, keys.phi, keys.e, keys.d], [25591n, 25272n, 7n, 10831n]);
  assert.equal((keys.e * keys.d) % keys.phi, 1n);
});

test('små primtal: samme ciphertext, samme dekryptering og samme volapyk med forkert d som Java', () => {
  const keys = keysFor('small');
  const sent = encryptText(MESSAGE, keys);
  assert.deepEqual(sent.map(x => Number(x.c)), JAVA_CIPHER);
  const ciphers = sent.map(x => x.c);
  assert.equal(decryptText(ciphers, keys, keys.d).map(x => x.ch).join(''), MESSAGE);
  assert.equal(decryptText(ciphers, keys, WRONG_D).map(x => x.ch).join(''), JAVA_WRONG);
});

test('Eva knækker små primtal med trial division (MainRsa.crack)', () => {
  const keys = keysFor('small');
  assert.deepEqual(trialDivision(keys.n), { divisor: 157n, tries: 79 });
  const stolen = generateKeys(157n, keys.n / 157n, keys.e);
  assert.equal(stolen.d, keys.d);
});

test('tegn med code point ≥ n kaster en exception (som SimpleRsa.encryptText)', () => {
  assert.throws(() => encryptText('Hej 😀', keysFor('small')), /for stort/);
  // Med 2048-bit n er alle tegn mindre end n.
  assert.equal(encryptText('Hej 😀', keysFor('big')).length, 5);
});

test('generateKeys afviser ugyldige p, q og e som Java', () => {
  assert.throws(() => generateKeys(157n, 157n, 7n), /primtal/);
  assert.throws(() => generateKeys(155n, 163n, 7n), /primtal/);
  assert.throws(() => generateKeys(157n, 163n, 6n), /gcd/);
});

test('square-and-multiply: én runde pr. bit og samme resultat som m^e', () => {
  const { rows, result } = modPowSteps(77n, 7n, 25591n);
  assert.equal(rows.length, 3);
  assert.equal(result, 77n ** 7n % 25591n);
  assert.equal(modPowSteps(77n, 65537n, keysFor('big').n).rows.length, 17);
});

test('store primtal: 2048-bit n, Bob læser beskeden, Eva giver op', () => {
  const keys = keysFor('big');
  assert.equal(keys.n.toString(2).length, 2048);
  assert.equal(keys.n.toString().length, 617);
  // Fermat-tjek: p og q er primtal (bekræftet med isProbablePrime i Java)
  assert.equal(modPow(2n, keys.p - 1n, keys.p), 1n);
  assert.equal(modPow(2n, keys.q - 1n, keys.q), 1n);
  const ciphers = encryptText(MESSAGE, keys).map(x => x.c);
  assert.equal(decryptText(ciphers, keys, keys.d).map(x => x.ch).join(''), MESSAGE);
  // Forkert d giver tal over 0x10FFFF, som ikke er tegn
  assert.ok(decryptText(ciphers, keys, WRONG_D).every(x => x.ch === '�'));
  const crack = trialDivision(keys.n, keySets.big.maxTries);
  assert.equal(crack.divisor, null);
  assert.equal(crack.tries, keySets.big.maxTries);
});
