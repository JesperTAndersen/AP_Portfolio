package app.complexity;

import java.util.HashSet;
import java.util.Set;
import java.util.TreeSet;

public class SetComparison
{
    private static final int STUDENTS = 100_000;

    public static void run()
    {
        System.out.println("- TreeSet vs HashSet med Student -");
        countCalls("TreeSet", new TreeSet<>());
        countCalls("HashSet", new HashSet<>());
        System.out.println();

        System.out.println(STUDENTS + " studerende, tid i ms pr. kørsel");
        testSet("TreeSet", new TreeSet<>());
        testSet("HashSet", new HashSet<>());
        System.out.println();
    }

    private static void countCalls(String name, Set<Student> set)
    {
        for (int id = 0; id < STUDENTS; id++)
        {
            set.add(new Student(id, "Student " + id));
        }
        System.out.println(name + " med " + set.size() + " studerende:");

        Student.resetCounters();
        set.add(new Student(STUDENTS, "Ny"));
        System.out.println("  add       -> " + Student.counters());

        // Nyt objekt med samme id, så det skal findes via compareTo eller hashCode + equals.
        Student.resetCounters();
        boolean found = set.contains(new Student(42, "Kopi"));
        System.out.println("  contains  -> " + Student.counters() + "  (fundet: " + found + ")");

        Student.resetCounters();
        set.remove(new Student(42, "Kopi"));
        System.out.println("  remove    -> " + Student.counters());
    }

    private static void testSet(String name, Set<Student> set)
    {
        System.out.println(name);
        for (int run = 1; run <= Complexity.RUNS; run++)
        {
            double addTime = timeAddStudents(set);
            double containsTime = timeContainsStudents(set);
            double removeTime = timeRemoveStudents(set);

            System.out.printf("  kørsel %d:  add %.3f   contains %.3f   remove %.3f%n",
                    run, addTime, containsTime, removeTime);
        }
    }

    private static double timeAddStudents(Set<Student> set)
    {
        long start = System.nanoTime();
        for (int id = 0; id < STUDENTS; id++)
        {
            set.add(new Student(id, "Student " + id));
        }
        return Complexity.msSince(start);
    }

    // Nye objekter med samme id, så det skal findes via compareTo eller hashCode + equals.
    private static double timeContainsStudents(Set<Student> set)
    {
        long start = System.nanoTime();
        for (int id = 0; id < STUDENTS; id++)
        {
            set.contains(new Student(id, "Kopi"));
        }
        return Complexity.msSince(start);
    }

    private static double timeRemoveStudents(Set<Student> set)
    {
        long start = System.nanoTime();
        for (int id = 0; id < STUDENTS; id++)
        {
            set.remove(new Student(id, "Kopi"));
        }
        return Complexity.msSince(start);
    }
}
