package app.searchandsort;

public class MergeSort implements SortStrategy
{
    private int comparisons = 0;

    @Override
    public void sort(Product[] products)
    {
        comparisons = 0;
        mergeSort(products);
    }

    private void mergeSort(Product[] products)
    {
        if (products.length < 2)
        {
            return;
        }

        // 1. DEL
        int middle = products.length / 2;
        Product[] left = new Product[middle];
        Product[] right = new Product[products.length - middle];
        for (int i = 0; i < middle; i++)
        {
            left[i] = products[i];
        }
        for (int i = middle; i < products.length; i++)
        {
            right[i - middle] = products[i];
        }

        // 2. LØS REKURSIVT
        mergeSort(left);
        mergeSort(right);

        // 3. KOMBINÉR (FLET)
        merge(products, left, right);
    }

    private void merge(Product[] result, Product[] left, Product[] right)
    {
        int resultIndex = 0;
        int leftIndex = 0;
        int rightIndex = 0;

        while (leftIndex < left.length && rightIndex < right.length)
        {
            comparisons++;
            // <= (ikke <) holder den stabil: ved samme pris vinder left.
            if (left[leftIndex].getPrice() <= right[rightIndex].getPrice())
            {
                result[resultIndex] = left[leftIndex];
                leftIndex++;
            }
            else
            {
                result[resultIndex] = right[rightIndex];
                rightIndex++;
            }
            resultIndex++;
        }

        while (leftIndex < left.length)
        {
            result[resultIndex] = left[leftIndex];
            leftIndex++;
            resultIndex++;
        }
        while (rightIndex < right.length)
        {
            result[resultIndex] = right[rightIndex];
            rightIndex++;
            resultIndex++;
        }
    }

    @Override
    public String getName()
    {
        return "Merge Sort";
    }

    @Override
    public int getComparisons()
    {
        return comparisons;
    }

    // Merge Sort kopierer i stedet for at bytte.
    @Override
    public int getSwaps()
    {
        return 0;
    }
}
