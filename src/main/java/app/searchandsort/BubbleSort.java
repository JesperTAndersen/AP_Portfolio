package app.searchandsort;

public class BubbleSort implements SortStrategy
{
    // Tællerne hører til objektet, ikke klassen: hver strategi tæller sit eget arbejde.
    private int comparisons = 0;
    private int swaps = 0;

    @Override
    public void sort(Product[] products)
    {
        comparisons = 0;
        swaps = 0;
        int n = products.length;

        for (int i = 0; i < n - 1; i++)
        {
            boolean swapped = false;

            for (int j = 0; j < n - 1 - i; j++)
            {
                comparisons++;
                if (products[j].getPrice() > products[j + 1].getPrice())
                {
                    Product temp = products[j];
                    products[j] = products[j + 1];
                    products[j + 1] = temp;
                    swaps++;
                    swapped = true;
                }
            }

            if (!swapped)
            {
                break;
            }
        }
    }

    // ---------- Strategy: det SortingMain spørger om ----------

    @Override
    public String getName()
    {
        return "Bubble Sort";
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
