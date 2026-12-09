package app.complexity;

import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;
import java.util.PriorityQueue;
import java.util.Queue;

public class QueueComparison
{
    public static void run()
    {
        System.out.println("- PriorityQueue og ArrayDeque -");
        int[] numbers = {5, 1, 4, 2, 3};
        System.out.println("Sætter ind i rækkefølgen " + Arrays.toString(numbers));

        PriorityQueue<Integer> priorityQueue = new PriorityQueue<>();

        Queue<Integer> queue = new ArrayDeque<>();// som Queue kan den offer/poll (FIFO)
        Deque<Integer> stack = new ArrayDeque<>();// som Deque kan den push/pop (LIFO)

        for (int number : numbers)
        {
            priorityQueue.offer(number);
            queue.offer(number);
            stack.push(number);
        }

        System.out.print("  PriorityQueue poll(): ");
        while (!priorityQueue.isEmpty())
        {
            System.out.print(priorityQueue.poll() + " ");
        }

        System.out.print("\n  ArrayDeque    poll(): ");
        while (!queue.isEmpty())
        {
            System.out.print(queue.poll() + " ");
        }

        System.out.print("\n  ArrayDeque    pop():  ");
        while (!stack.isEmpty())
        {
            System.out.print(stack.pop() + " ");
        }
        System.out.println();
    }
}
