package app.searchandsort;

public class HeapSort implements SortStrategy
{
    private int comparisons = 0;
    private int swaps = 0;

    @Override
    public void sort(Product[] products)
    {
        comparisons = 0;
        swaps = 0;
        int n = products.length;

        // FASE 1: BYG MAX-HEAPEN
        for (int i = n / 2 - 1; i >= 0; i--)
        {
            heapify(products, n, i);
        }

        // FASE 2: BYT ROOT MED SIDSTE, GENOPRET HEAPEN
        for (int end = n - 1; end > 0; end--)
        {
            swap(products, 0, end);

            heapify(products, end, 0);
        }
    }

    // heapSize: resten af arrayet er allerede sorteret og må ikke røres.
    private void heapify(Product[] products, int heapSize, int i)
    {
        int largest = i;
        int leftChild = 2 * i + 1;
        int rightChild = 2 * i + 2;

        if (leftChild < heapSize)
        {
            comparisons++;
            if (products[leftChild].getPrice() > products[largest].getPrice())
            {
                largest = leftChild;
            }
        }
        if (rightChild < heapSize)
        {
            comparisons++;
            if (products[rightChild].getPrice() > products[largest].getPrice())
            {
                largest = rightChild;
            }
        }

        if (largest != i)
        {
            swap(products, i, largest);
            heapify(products, heapSize, largest);
        }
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
        return "Heap Sort";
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
