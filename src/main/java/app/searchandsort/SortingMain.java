package app.searchandsort;

public class SortingMain
{
    private static final SortStrategy[] ALGORITHMS = {new BubbleSort(), new MergeSort(), new QuickSort(), new HeapSort()};
    private static final int[] SIZES = {1_000, 2_000, 4_000};

    public static void main(String[] args)
    {
        System.out.println("Datasæt (tilfældig rækkefølge):");
        printProducts(Datasets.randomOrder());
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

    private static void runOnWebshop(Sorter sorter)
    {
        System.out.println("- " + sorter.getName() + " (10 varer) -");

        Product[] randomResult = sorter.run("tilfældig", Datasets.randomOrder());
        sorter.run("sorteret ", Datasets.sortedOrder());
        sorter.run("omvendt  ", Datasets.reversedOrder());

        System.out.print("  resultat (tilfældig): ");
        printProducts(randomResult);
        System.out.println();
    }

    private static void compareQuickSortPivots()
    {
        System.out.println("- Quick Sort: pivot = sidste element vs medianen af tre (sammenligninger) -");
        System.out.println("      n   sorteret: sidste   median   |   tilfældig: sidste   median");

        QuickSort quickSort = new QuickSort();
        for (int n : SIZES)
        {
            Product[] sorted = Datasets.createSorted(n);
            Product[] random = Datasets.createRandom(n);
            System.out.printf("  %5d   %16d %8d   | %19d %8d%n", n,
                    countLast(quickSort, sorted), countMedian(quickSort, sorted),
                    countLast(quickSort, random), countMedian(quickSort, random));
        }
        System.out.println();
    }

    private static int countLast(QuickSort quickSort, Product[] products)
    {
        quickSort.sort(products.clone());
        return quickSort.getComparisons();
    }

    private static int countMedian(QuickSort quickSort, Product[] products)
    {
        quickSort.sortMedianOfThree(products.clone());
        return quickSort.getComparisons();
    }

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
            Product[] products = Datasets.createInput(input, n);
            System.out.printf(" %10d", sorter.countComparisons(products));
        }
        System.out.println();
    }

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
