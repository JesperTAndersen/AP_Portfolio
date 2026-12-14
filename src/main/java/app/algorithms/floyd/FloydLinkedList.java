package app.algorithms.floyd;

import java.util.HashSet;
import java.util.Set;

public class FloydLinkedList
{
    private static final int STATION_SIZE = 1000000;
    private static final int RING_START = 400000;
    private static final int RUNS = 5;

    public static void main(String[] args)
    {
        // Opgave 1 og 2: stationen
        Node a = new Node("A");
        Node b = new Node("B");
        Node c = new Node("C");
        Node d = new Node("D");
        Node e = new Node("E");
        Node f = new Node("F");

        a.next = b;
        b.next = c;
        c.next = d;
        d.next = e;
        e.next = c;

        analyse("Opgave 1 og 2: E -> C", a);

        // Opgave 3: udgangen og kanttilfælde
        e.next = f;
        analyse("Opgave 3: E -> F", a);

        analyse("Rute uden rum (head er null)", null);

        Node alone = new Node("A");
        alone.next = alone;
        analyse("Ét rum, der peger på sig selv", alone);

        // To forskellige noder, der begge hedder C.
        Node sameNames = buildRoute("A", "B", "C", "D", "C");
        analyse("To rum med samme navn", sameNames);
        analyse("Ingen ring, lige antal rum", buildRoute("A", "B", "C", "D"));
        analyse("Ingen ring, ulige antal rum", buildRoute("A", "B", "C", "D", "E"));

        // Opgave 4: logbog eller to markører?
        compareOnBigStation();
    }

    private static void analyse(String title, Node head)
    {
        System.out.println(title);

        Node meeting = findMeetingPoint(head);
        if (meeting == null)
        {
            System.out.println("  ingen ring");
            System.out.println();
            return;
        }

        Node cycleStart = findCycleStart(head, meeting);

        System.out.println("  mødested:        " + meeting);
        System.out.println("  ringens start:   " + cycleStart);
        System.out.println("  ringens længde:  " + cycleLength(meeting));
        System.out.println("  halens længde:   " + tailLength(head, cycleStart));
        System.out.println();
    }

    // Fase 1: kører autopiloten i ring?
    private static Node findMeetingPoint(Node head)
    {
        Node turtle = head;
        Node hare = head;

        while (hare != null && hare.next != null)
        {
            turtle = turtle.next;
            hare = hare.next.next;

            if (turtle == hare)
            {
                return turtle;
            }
        }

        return null;
    }

    // Fase 2: hvor starter ringen?
    private static Node findCycleStart(Node head, Node meeting)
    {
        Node turtle = head;
        Node hare = meeting;

        while (turtle != hare)
        {
            turtle = turtle.next;
            hare = hare.next;
        }

        return turtle;
    }

    private static int cycleLength(Node meeting)
    {
        int length = 1;
        Node current = meeting.next;

        while (current != meeting)
        {
            current = current.next;
            length++;
        }

        return length;
    }

    private static int tailLength(Node head, Node cycleStart)
    {
        int length = 0;
        Node current = head;

        while (current != cycleStart)
        {
            current = current.next;
            length++;
        }

        return length;
    }

    private static void compareOnBigStation()
    {
        System.out.printf("Opgave 4: %,d rum, ringen starter i R%d%n", STATION_SIZE, RING_START);
        Node head = buildStation(STATION_SIZE, RING_START);

        System.out.println("  kørsel   Floyd (ms)   logbog (ms)   fundet");

        for (int run = 1; run <= RUNS; run++)
        {
            long start = System.nanoTime();
            Node meeting = findMeetingPoint(head);
            Node floydStart = findCycleStart(head, meeting);
            long floydTime = System.nanoTime() - start;

            start = System.nanoTime();
            Node logbookStart = findCycleStartWithLogbook(head, new HashSet<>());
            long logbookTime = System.nanoTime() - start;

            System.out.printf("  %6d   %10.1f   %11.1f   %s / %s%n",
                    run, ms(floydTime), ms(logbookTime), floydStart, logbookStart);
        }

        // Brugt heap før og efter, mens logbogen stadig er i live.
        long before = usedMemory();
        Set<Node> logbook = new HashSet<>();
        findCycleStartWithLogbook(head, logbook);
        long logbookBytes = usedMemory() - before;

        System.out.println();
        System.out.printf("  logbog:  %,d rum gemt, ca. %.0f MB ekstra%n", logbook.size(), logbookBytes / 1_000_000.0);
        System.out.println("  Floyd:   2 referencer (turtle og hare), uanset antal rum");
    }

    // Logbogen gives med, så main kan måle, hvor meget hukommelse den fylder.
    private static Node findCycleStartWithLogbook(Node head, Set<Node> logbook)
    {
        Node current = head;

        while (current != null)
        {
            if (logbook.contains(current))
            {
                return current;
            }

            logbook.add(current);
            current = current.next;
        }

        return null;
    }

    private static Node buildRoute(String... names)
    {
        Node head = null;
        for (int i = names.length - 1; i >= 0; i--)
        {
            Node room = new Node(names[i]);
            room.next = head;
            head = room;
        }
        return head;
    }

    // Alle rum oprettes først, så next kan pege på et rum, der allerede findes.
    private static Node buildStation(int size, int ringStart)
    {
        Node[] rooms = new Node[size];

        for (int i = 0; i < size; i++)
        {
            rooms[i] = new Node("R" + i);
        }

        for (int i = 0; i < size - 1; i++)
        {
            rooms[i].next = rooms[i + 1];
        }

        rooms[size - 1].next = rooms[ringStart];
        return rooms[0];
    }

    private static long usedMemory()
    {
        Runtime runtime = Runtime.getRuntime();
        System.gc();
        return runtime.totalMemory() - runtime.freeMemory();
    }

    private static double ms(long nanos)
    {
        return nanos / 1_000_000.0;
    }
}
