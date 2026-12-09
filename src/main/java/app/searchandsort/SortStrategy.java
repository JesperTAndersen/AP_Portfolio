package app.searchandsort;

public interface SortStrategy
{
    String getName();

    void sort(Product[] products);

    int getComparisons();

    int getSwaps();
}
