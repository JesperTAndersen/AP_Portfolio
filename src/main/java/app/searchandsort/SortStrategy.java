package app.searchandsort;

// Strategy: alle fire algoritmer kan det samme udefra, så SortingMain kan behandle dem ens
// og skifte algoritme uden at vide hvilken det er. Hvordan der sorteres, står i hver klasse.
public interface SortStrategy
{
    String getName();

    void sort(Product[] products);

    int getComparisons();

    int getSwaps();
}
