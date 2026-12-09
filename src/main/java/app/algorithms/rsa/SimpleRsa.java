package app.algorithms.rsa;

import java.math.BigInteger;

public class SimpleRsa
{
    // Største modulus, hvor (modulus - 1)^2 stadig kan ligge i en long: sqrt(Long.MAX_VALUE).
    private static final long MAX_SAFE_MODULUS = 3_037_000_499L;

    private long p;
    private long q;
    private long phi;
    private long n;
    private long e;
    private long d;

    public void generateKeys(long p, long q, long publicExponent)
    {
        if (p == q || !isPrime(p) || !isPrime(q))
        {
            throw new IllegalArgumentException("p og q skal være to forskellige primtal");
        }

        long modulus = Math.multiplyExact(p, q);

        if (modulus > MAX_SAFE_MODULUS)
        {
            throw new IllegalArgumentException("modulus er for stor");
        }

        long phi = Math.multiplyExact(p - 1, q - 1);

        if (publicExponent <= 1 || publicExponent >= phi || gcd(publicExponent, phi) != 1)
        {
            throw new IllegalArgumentException(
                    "e skal ligge mellem 1 og φ(n), og gcd(e, φ(n)) skal være 1.");
        }

        long privateExponent = modInverse(publicExponent, phi);

        this.p = p;
        this.q = q;
        this.phi = phi;
        this.n = modulus;
        this.e = publicExponent;
        this.d = privateExponent;
    }

    // Et sammensat tal slipper igennem med sandsynlighed højst 2^-40.
    private static boolean isPrime(long number)
    {
        return BigInteger.valueOf(number).isProbablePrime(40);
    }

    private static long gcd(long a, long b)
    {
        while (b != 0)
        {
            long tmp = a % b;
            a = b;
            b = tmp;
        }
        return a;
    }

    private static long modInverse(long a, long modulus)
    {
        return BigInteger.valueOf(a)
                .modInverse(BigInteger.valueOf(modulus))
                .longValueExact();
    }

    // Square-and-multiply
    private static long modPow(long base, long exponent, long modulus)
    {
        long result = 1;
        base = base % modulus;

        while (exponent > 0)
        {
            if (exponent % 2 == 1)
            {
                result = (result * base) % modulus;
            }

            base = (base * base) % modulus;
            exponent = exponent / 2;
        }
        return result;
    }

    public long encrypt(long message)
    {
        return modPow(message, e, n);
    }

    public long decrypt(long cipher)
    {
        return modPow(cipher, d, n);
    }

    public long decrypt(long cipher, long privateExponent)
    {
        return modPow(cipher, privateExponent, n);
    }

    public long[] encryptText(String message)
    {
        int[] codePoints = message.codePoints().toArray();

        long[] encrypted = new long[codePoints.length];

        for (int i = 0; i < codePoints.length; i++)
        {
            if (codePoints[i] >= n)
            {
                throw new IllegalArgumentException(
                        "Tegnet '" + Character.toString(codePoints[i]) + "' er for stort til n = " + n);
            }

            encrypted[i] = encrypt(codePoints[i]);
        }

        return encrypted;
    }

    public String decryptText(long[] encrypted)
    {
        return decryptText(encrypted, d);
    }

    public String decryptText(long[] encrypted, long privateExponent)
    {
        StringBuilder message = new StringBuilder();

        for (long cipher : encrypted)
        {
            message.appendCodePoint((int) decrypt(cipher, privateExponent));
        }

        return message.toString();
    }

    public long getP()
    {
        return p;
    }

    public long getQ()
    {
        return q;
    }

    public long getPhi()
    {
        return phi;
    }

    public long getN()
    {
        return n;
    }

    public long getE()
    {
        return e;
    }

    public long getD()
    {
        return d;
    }
}
