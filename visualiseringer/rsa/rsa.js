/* RSA-beregningerne bag siden (ingen DOM). Små primtal = samme værdier og samme løkker som SimpleRsa/MainRsa.
   Store primtal findes kun her: samme algoritme, men med BigInt, fordi en long i Java løber over.
   Alle tal er BigInt, så samme kode virker for begge. */
const RsaDemo = (() => {
  const keySets = {
    small: { label: 'Små primtal (som Java)', p: 157n, q: 163n, e: 7n, maxTries: Infinity },
    // To 1024-bit primtal, tjekket med BigInteger.isProbablePrime i Java. 65537 er standard-e i rigtig RSA.
    big: {
      label: 'Store primtal (2048 bit)',
      p: 173322849800564283024731582906043066076887150117342410650809249994384696023487406956105178660796774712545883106972950624986450559878832931478110308031827604810878599109840953000128402868626425899610435743076396670125616733024227589689812879525515289922893054732396857674981506773249384842561937375260680120883n,
      q: 96840743224748216215452591433556340225080360264959422471875042166934491507380058687646539456288874686215418899023952269341650696218537884628681912228048904141546678474728048800106267084933599047540960315856865365349763728686533825499992122028334467646664155244661330044251033896386647008589019523320150079057n,
      e: 65537n,
      // Eva giver op her. Hvert forsøg er en division af et 617-cifret tal.
      maxTries: 100000
    }
  };
  const WRONG_D = 1234n;
  const MESSAGE = 'Mødes ved broen kl. 20';
  const MAX_CODE_POINT = 0x10FFFFn;
  // Trial division til primtjek kun på små tal. De store er tjekket på forhånd (Miller-Rabin).
  const TRIAL_LIMIT = 10n ** 12n;

  const digits = x => x.toString().length;
  const bits = x => x.toString(2).length;
  const short = x => { const s = x.toString(); return s.length <= 14 ? s : `${s.slice(0, 6)}…${s.slice(-6)}`; };

  // ---------- Algoritmerne (samme løkker som SimpleRsa og MainRsa) ----------

  function isPrime(number) {
    if (number < 2n) return false;
    for (let divisor = 2n; divisor * divisor <= number; divisor++) {
      if (number % divisor === 0n) return false;
    }
    return true;
  }

  // SimpleRsa.gcd: én række pr. runde i while-løkken
  function gcdSteps(a, b) {
    const rows = [];
    while (b !== 0n) {
      const tmp = a % b;
      rows.push({ a, b, tmp });
      a = b;
      b = tmp;
    }
    return { gcd: a, rows };
  }

  // Det, BigInteger.modInverse gør inde i SimpleRsa.modInverse: udvidet Euklid.
  // t holder styr på, hvor mange a'er hver rest r består af (mod modulus).
  function modInverseSteps(a, modulus) {
    let oldR = modulus, r = a;
    let oldT = 0n, t = 1n;
    const rows = [{ quotient: null, r: oldR, t: oldT }, { quotient: null, r, t }];
    while (r !== 0n) {
      const quotient = oldR / r;
      [oldR, r] = [r, oldR - quotient * r];
      [oldT, t] = [t, oldT - quotient * t];
      rows.push({ quotient, r, t });
    }
    if (oldR !== 1n) throw new Error(`${a} har ingen invers mod ${modulus}`);
    return { inverse: ((oldT % modulus) + modulus) % modulus, rawT: oldT, rows };
  }

  // SimpleRsa.modPow: én række pr. runde
  function modPowSteps(base, exponent, modulus) {
    const rows = [];
    let result = 1n;
    base = base % modulus;
    while (exponent > 0n) {
      const bit = exponent % 2n;
      const before = result, baseBefore = base;
      if (bit === 1n) result = (result * base) % modulus;
      base = (base * base) % modulus;
      rows.push({ exponent, bit, base: baseBefore, before, result, squared: base, half: exponent / 2n });
      exponent = exponent / 2n;
    }
    return { result, rows };
  }

  function modPow(base, exponent, modulus) {
    let result = 1n;
    base = base % modulus;
    while (exponent > 0n) {
      if (exponent % 2n === 1n) result = (result * base) % modulus;
      base = (base * base) % modulus;
      exponent = exponent / 2n;
    }
    return result;
  }

  function generateKeys(p, q, e) {
    if (p === q || (p < TRIAL_LIMIT && !isPrime(p)) || (q < TRIAL_LIMIT && !isPrime(q))) {
      throw new Error('p og q skal være to forskellige primtal');
    }
    const n = p * q;
    const phi = (p - 1n) * (q - 1n);
    const euclid = gcdSteps(e, phi);
    if (e <= 1n || e >= phi || euclid.gcd !== 1n) throw new Error('e skal ligge mellem 1 og φ(n), og gcd(e, φ(n)) skal være 1.');
    const inverse = modInverseSteps(e, phi);
    return { p, q, n, phi, e, d: inverse.inverse, euclid, inverse };
  }

  // Et code point over 0x10FFFF er ikke et tegn (sker kun med forkert d og store primtal).
  const toChar = m => (m > MAX_CODE_POINT ? '�' : String.fromCodePoint(Number(m)));

  // SimpleRsa.encryptText. [...message] deler i code points ligesom message.codePoints().
  function encryptText(message, keys) {
    return [...message].map(ch => {
      const m = BigInt(ch.codePointAt(0));
      if (m >= keys.n) throw new Error(`Tegnet '${ch}' (code point ${m}) er for stort til n = ${keys.n}`);
      return { ch, m, c: modPow(m, keys.e, keys.n) };
    });
  }

  // SimpleRsa.decryptText med valgfri private key
  function decryptText(ciphers, keys, d) {
    return ciphers.map(c => {
      const m = modPow(c, d, keys.n);
      return { c, m, ch: toChar(m) };
    });
  }

  // MainRsa.trialDivision: 2 først, så kun ulige divisorer op til √n. Med maxTries giver Eva op (kun store primtal).
  function trialDivision(n, maxTries = Infinity) {
    if (n % 2n === 0n) return { divisor: 2n, tries: 1 };
    let tries = 1;
    for (let divisor = 3n; divisor * divisor <= n; divisor += 2n) {
      if (tries >= maxTries) return { divisor: null, tries, last: divisor - 2n };
      tries++;
      if (n % divisor === 0n) return { divisor, tries };
    }
    throw new Error(`n = ${n} kan ikke faktoriseres (n er et primtal)`);
  }

  return {
    keySets, WRONG_D, MESSAGE,
    isPrime, gcdSteps, modInverseSteps, modPowSteps, modPow, generateKeys, encryptText, decryptText, trialDivision,
    toChar, digits, bits, short
  };
})();

if (typeof module !== 'undefined') module.exports = RsaDemo;
