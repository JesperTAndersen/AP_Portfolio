package app.complexity;

import java.util.ArrayList;
import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class SearchComparison
{
    public static void run()
    {
        System.out.println("- Contains: ArrayList vs HashSet (" + Complexity.SIZE + " elementer, 100 kald, tid i ms) -");
        List<Integer> list = new ArrayList<>();
        Set<Integer> set = new HashSet<>();
        Complexity.fill(list);
        Complexity.fill(set);

        testContains("ArrayList", list);
        testContains("HashSet", set);
        System.out.println();
    }

    private static void testContains(String name, Collection<Integer> data)
    {
        int first = 0;
        int last = Complexity.SIZE - 1;
        int missing = -1;

        System.out.println(name);
        for (int run = 1; run <= Complexity.RUNS; run++)
        {
            double firstTime = timeContains(data, first);
            double lastTime = timeContains(data, last);
            double missingTime = timeContains(data, missing);

            System.out.printf("  kørsel %d:  forrest %.3f   bagerst %.3f   findes ikke %.3f%n",
                    run, firstTime, lastTime, missingTime);
        }
    }

    private static double timeContains(Collection<Integer> data, int value)
    {
        long start = System.nanoTime();
        for (int i = 0; i < 100; i++)
        {
            data.contains(value);
        }
        return Complexity.msSince(start);
    }
}
