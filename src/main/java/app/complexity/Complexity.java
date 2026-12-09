package app.complexity;

import java.util.Collection;

public class Complexity
{
    static final int SIZE = 500_000;
    static final int RUNS = 5;

    public static void main(String[] args)
    {
        ListComparison.run();
        SearchComparison.run();
        SetComparison.run();
        QueueComparison.run();
    }

    static void fill(Collection<Integer> collection)
    {
        for (int i = 0; i < SIZE; i++)
        {
            collection.add(i);
        }
    }

    // nanoTime giver nanosekunder; 1 ms = 1.000.000 ns.
    static double msSince(long start)
    {
        return (System.nanoTime() - start) / 1_000_000.0;
    }
}
