package app.searchandsort;

import java.util.Random;

public class SortingMain
{
    // De fire algoritmer som objekter bag samme interface. Sorter får én ad gangen via setStrategy().
    private static final SortStrategy[] ALGORITHMS = {new BubbleSort(), new MergeSort(), new QuickSort(), new HeapSort()};
    private static final int[] SIZES = {1_000, 2_000, 4_000};

    public static void main(String[] args)
    {
        System.out.println("Datasæt (tilfældig rækkefølge):");
        printProducts(randomOrder());
        System.out.println();

        Sorter sorter = new Sorter(ALGORITHMS[0]);
        for (SortStrategy algorithm : ALGORITHMS)
        {
            sorter.setStrategy(algorithm);
            runOnWebshop(sorter);
        }

        compareQuickSortPivots();
        compareAllOnBigData(sorter);
    }

    // To par med samme pris: Hoodie/Sweater (299) og T-shirt/Bælte (149).
    // I input står Hoodie før Sweater og T-shirt før Bælte. En stabil sortering bevarer det.
    private static Product[] randomOrder()
    {
        return new Product[]{
                new Product("Hoodie", 299),
                new Product("T-shirt", 149),
                new Product("Jakke", 499),
                new Product("Kasket", 99),
                new Product("Sokker", 49),
                new Product("Bukser", 349),
                new Product("Sweater", 299),
                new Product("Sko", 599),
                new Product("Bælte", 149),
                new Product("Skjorte", 249)
        };
    }

    private static Product[] sortedOrder()
    {
        return new Product[]{
                new Product("Sokker", 49),
                new Product("Kasket", 99),
                new Product("T-shirt", 149),
                new Product("Bælte", 149),
                new Product("Skjorte", 249),
                new Product("Hoodie", 299),
                new Product("Sweater", 299),
                new Product("Bukser", 349),
                new Product("Jakke", 499),
                new Product("Sko", 599)
        };
    }

    private static Product[] reversedOrder()
    {
        return new Product[]{
                new Product("Sko", 599),
                new Product("Jakke", 499),
                new Product("Bukser", 349),
                new Product("Sweater", 299),
                new Product("Hoodie", 299),
                new Product("Skjorte", 249),
                new Product("Bælte", 149),
                new Product("T-shirt", 149),
                new Product("Kasket", 99),
                new Product("Sokker", 49)
        };
    }

    private static void runOnWebshop(Sorter sorter)
    {
        System.out.println("- " + sorter.getName() + " (10 varer) -");
        Product[] randomResult = sorter.run("tilfældig", randomOrder());
        sorter.run("sorteret ", sortedOrder());
        sorter.run("omvendt  ", reversedOrder());

        System.out.print("  resultat (tilfældig): ");
        printProducts(randomResult);
        System.out.println();
    }

    // ---------- Quick Sort: sidste element vs medianen af tre som pivot ----------

    private static void compareQuickSortPivots()
    {
        System.out.println("- Quick Sort: pivot = sidste element vs medianen af tre (sammenligninger) -");
        System.out.println("      n   sorteret: sidste   median   |   tilfældig: sidste   median");
        // sortMedianOfThree er ikke en del af SortStrategy, så her skal vi bruge QuickSort selv.
        QuickSort quickSort = new QuickSort();
        for (int n : SIZES)
        {
            Product[] sorted = createSorted(n);
            quickSort.sort(sorted.clone());
            int sortedLast = quickSort.getComparisons();
            quickSort.sortMedianOfThree(sorted.clone());
            int sortedMedian = quickSort.getComparisons();

            Product[] random = createRandom(n);
            quickSort.sort(random.clone());
            int randomLast = quickSort.getComparisons();
            quickSort.sortMedianOfThree(random.clone());
            int randomMedian = quickSort.getComparisons();

            System.out.printf("  %5d   %16d %8d   | %19d %8d%n", n, sortedLast, sortedMedian, randomLast, randomMedian);
        }
        System.out.println();
    }

    // ---------- Alle fire på større datasæt ----------

    private static void compareAllOnBigData(Sorter sorter)
    {
        System.out.println("- Alle fire, sammenligninger på større datasæt -");
        System.out.println("  algoritme       input           n=1000     n=2000     n=4000");
        for (SortStrategy algorithm : ALGORITHMS)
        {
            sorter.setStrategy(algorithm);
            printBigRow(sorter, "tilfældig");
            printBigRow(sorter, "sorteret");
            printBigRow(sorter, "omvendt");
        }
    }

    private static void printBigRow(Sorter sorter, String input)
    {
        System.out.printf("  %-14s  %-10s", sorter.getName(), input);
        for (int n : SIZES)
        {
            Product[] products;
            if (input.equals("tilfældig"))
            {
                products = createRandom(n);
            }
            else if (input.equals("sorteret"))
            {
                products = createSorted(n);
            }
            else
            {
                products = createReversed(n);
            }
            System.out.printf(" %10d", sorter.countComparisons(products));
        }
        System.out.println();
    }

    private static Product[] createSorted(int n)
    {
        Product[] products = new Product[n];
        for (int i = 0; i < n; i++)
        {
            products[i] = new Product("Vare " + i, i);
        }
        return products;
    }

    private static Product[] createReversed(int n)
    {
        Product[] products = new Product[n];
        for (int i = 0; i < n; i++)
        {
            products[i] = new Product("Vare " + i, n - i);
        }
        return products;
    }

    // Fast seed: samme "tilfældige" priser hver gang, så tallene kan sammenlignes mellem kørsler.
    private static Product[] createRandom(int n)
    {
        Random random = new Random(42);
        Product[] products = new Product[n];
        for (int i = 0; i < n; i++)
        {
            products[i] = new Product("Vare " + i, random.nextInt(10 * n));
        }
        return products;
    }

    // ---------- Hjælpemetoder ----------

    private static void printProducts(Product[] products)
    {
        for (int i = 0; i < products.length; i++)
        {
            System.out.print(products[i]);
            if (i < products.length - 1)
            {
                System.out.print(", ");
            }
        }
        System.out.println();
    }
}
