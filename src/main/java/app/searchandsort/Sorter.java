package app.searchandsort;

// Strategy-pattern, Context: kører og tjekker en sortering på samme måde, uanset hvilken algoritme
// den har fået. Algoritmen kan skiftes med setStrategy() uden at ændre noget her.
public class Sorter
{
    private SortStrategy strategy;

    public Sorter(SortStrategy strategy)
    {
        this.strategy = strategy;
    }

    public void setStrategy(SortStrategy strategy)
    {
        this.strategy = strategy;
    }

    public String getName()
    {
        return strategy.getName();
    }

    // Sorterer en kopi, så input kan bruges til at tjekke stabilitet bagefter.
    public Product[] run(String label, Product[] input)
    {
        Product[] products = input.clone();
        strategy.sort(products);

        System.out.printf("  %s  sammenligninger: %3d   ombytninger: %3d   sorteret: %s   stabil: %s%n",
                label, strategy.getComparisons(), strategy.getSwaps(), yesNo(isSorted(products)),
                stability(input, products));
        return products;
    }

    public int countComparisons(Product[] products)
    {
        strategy.sort(products);
        return strategy.getComparisons();
    }

    // Test af korrektheden: hver pris må ikke være større end den næste.
    private boolean isSorted(Product[] products)
    {
        for (int i = 0; i < products.length - 1; i++)
        {
            if (products[i].getPrice() > products[i + 1].getPrice())
            {
                return false;
            }
        }
        return true;
    }

    // Stabil = to varer med samme pris står i samme rækkefølge som i input.
    private String stability(Product[] input, Product[] result)
    {
        for (int i = 0; i < result.length - 1; i++)
        {
            Product first = result[i];
            Product second = result[i + 1];
            if (first.getPrice() == second.getPrice() && indexOf(input, first) > indexOf(input, second))
            {
                return "nej, " + first.getName() + " er sprunget foran " + second.getName();
            }
        }
        return "ja";
    }

    private int indexOf(Product[] products, Product target)
    {
        for (int i = 0; i < products.length; i++)
        {
            if (products[i] == target)
            {
                return i;
            }
        }
        return -1;
    }

    private String yesNo(boolean value)
    {
        return value ? "ja" : "nej";
    }
}
