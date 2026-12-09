package app.algorithms.rsa;

import java.util.Arrays;

public class MainRsa
{
    private static final long P = 157;
    private static final long Q = 163;
    private static final long E = 7;
    private static final long WRONG_D = 1234;
    private static final String MESSAGE = "Mødes ved broen kl. 20";

    public static void main(String[] args)
    {
        SimpleRsa bob = new SimpleRsa();
        bob.generateKeys(P, Q, E);
        System.out.println("Nøgler:      p = " + bob.getP() + ", q = " + bob.getQ() + ", n = " + bob.getN()
                + ", φ(n) = " + bob.getPhi() + ", e = " + bob.getE() + ", d = " + bob.getD());
        System.out.println();

        long[] cipher = bob.encryptText(MESSAGE);
        System.out.println("Besked:      " + MESSAGE);
        System.out.println("Krypteret:   " + Arrays.toString(cipher));
        System.out.println();

        String decrypted = bob.decryptText(cipher);
        System.out.println("Bob læser:   " + decrypted);
        System.out.println("Success:     " + MESSAGE.equals(decrypted));
        System.out.println("Forkert d:   " + bob.decryptText(cipher, WRONG_D));
        System.out.println();

        SimpleRsa stolen = crack(bob.getN(), bob.getE());
        System.out.println("Eva finder:  p = " + stolen.getP() + ", d = " + stolen.getD()
                + " og læser: " + stolen.decryptText(cipher));
    }

    private static SimpleRsa crack(long n, long e)
    {
        long p = trialDivision(n);
        long q = n / p;

        SimpleRsa stolen = new SimpleRsa();
        stolen.generateKeys(p, q, e);
        return stolen;
    }

    private static long trialDivision(long n)
    {
        if (n % 2 == 0)
        {
            return 2;
        }

        for (long divisor = 3; divisor * divisor <= n; divisor += 2)
        {
            if (n % divisor == 0)
            {
                return divisor;
            }
        }
        throw new IllegalArgumentException("n = " + n + " kan ikke faktoriseres (n er et primtal)");
    }
}
