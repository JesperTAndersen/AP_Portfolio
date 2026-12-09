package app.complexity;

import java.util.ArrayList;
import java.util.LinkedList;
import java.util.List;

public class ListComparison
{
    private static final int MIDDLE = Complexity.SIZE / 2;

    public static void run()
    {
        System.out.println("- ArrayList vs LinkedList (" + Complexity.SIZE + " elementer, tid i ms pr. kørsel) - ");
        List<Integer> arrayList = new ArrayList<>();
        List<Integer> linkedList = new LinkedList<>();
        Complexity.fill(arrayList);
        Complexity.fill(linkedList);

        testList("ArrayList", arrayList);
        testList("LinkedList", linkedList);
        System.out.println();
    }

    private static void testList(String name, List<Integer> list)
    {
        System.out.println(name);
        for (int run = 1; run <= Complexity.RUNS; run++)
        {
            double getTime = timeGet(list);
            double addTime = timeAddMiddle(list);
            double removeTime = timeRemoveMiddle(list);
            double addFrontTime = timeAddFront(list);

            // Start forfra med 500.000 elementer i næste kørsel.
            list.clear();
            Complexity.fill(list);

            System.out.printf("  kørsel %d:  get %.3f   add %.3f   remove %.3f   add(0) x 10.000 %.3f%n",
                    run, getTime, addTime, removeTime, addFrontTime);
        }
    }

    private static double timeGet(List<Integer> list)
    {
        long start = System.nanoTime();
        list.get(MIDDLE);
        return Complexity.msSince(start);
    }

    private static double timeAddMiddle(List<Integer> list)
    {
        long start = System.nanoTime();
        list.add(MIDDLE, 99);
        return Complexity.msSince(start);
    }

    private static double timeRemoveMiddle(List<Integer> list)
    {
        long start = System.nanoTime();
        list.remove(MIDDLE);
        return Complexity.msSince(start);
    }

    private static double timeAddFront(List<Integer> list)
    {
        long start = System.nanoTime();
        for (int i = 0; i < 10_000; i++)
        {
            list.add(0, 99);
        }
        return Complexity.msSince(start);
    }
}
