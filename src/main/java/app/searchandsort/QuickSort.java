package app.searchandsort;

public class QuickSort implements SortStrategy
{
    private int comparisons = 0;
    private int swaps = 0;

    // Pivot = sidste element (Lomuto).
    @Override
    public void sort(Product[] products)
    {
        comparisons = 0;
        swaps = 0;
        quickSort(products, 0, products.length - 1);
    }

    private void quickSort(Product[] products, int low, int high)
    {
        if (low >= high)
        {
            return;
        }

        // PARTITIONERING
        int pivotIndex = partition(products, low, high);

        // DE TO REKURSIVE KALD
        quickSort(products, low, pivotIndex - 1);
        quickSort(products, pivotIndex + 1, high);
    }

    private int partition(Product[] products, int low, int high)
    {
        int pivotPrice = products[high].getPrice();
        // low - 1: "<= pivot"-området er tomt i starten.
        int i = low - 1;

        // j < high: pivot sammenlignes ikke med sig selv.
        for (int j = low; j < high; j++)
        {
            comparisons++;
            if (products[j].getPrice() <= pivotPrice)
            {
                i++;
                swap(products, i, j);
            }
        }

        swap(products, i + 1, high);
        return i + 1;
    }

    public void sortMedianOfThree(Product[] products)
    {
        comparisons = 0;
        swaps = 0;
        quickSortMedianOfThree(products, 0, products.length - 1);
    }

    private void quickSortMedianOfThree(Product[] products, int low, int high)
    {
        if (low >= high)
        {
            return;
        }

        // Medianen flyttes ud på high, så partition() kan bruges uændret.
        moveMedianToEnd(products, low, high);
        int pivotIndex = partition(products, low, high);

        quickSortMedianOfThree(products, low, pivotIndex - 1);
        quickSortMedianOfThree(products, pivotIndex + 1, high);
    }

    private void moveMedianToEnd(Product[] products, int low, int high)
    {
        int middle = low + (high - low) / 2;

        comparisons++;
        if (products[middle].getPrice() < products[low].getPrice())
        {
            swap(products, low, middle);
        }
        comparisons++;
        if (products[high].getPrice() < products[low].getPrice())
        {
            swap(products, low, high);
        }
        comparisons++;
        if (products[high].getPrice() < products[middle].getPrice())
        {
            swap(products, middle, high);
        }

        swap(products, middle, high);
    }

    private void swap(Product[] products, int first, int second)
    {
        Product temp = products[first];
        products[first] = products[second];
        products[second] = temp;
        swaps++;
    }

    @Override
    public String getName()
    {
        return "Quick Sort";
    }

    @Override
    public int getComparisons()
    {
        return comparisons;
    }

    @Override
    public int getSwaps()
    {
        return swaps;
    }
}
