package app.searchandsort;

import java.util.Random;

class Datasets
{
    // To par med samme pris (Hoodie/Sweater, T-shirt/Bælte) til at teste stabilitet.
    static Product[] randomOrder()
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

    static Product[] sortedOrder()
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

    static Product[] reversedOrder()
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

    static Product[] createInput(String input, int n)
    {
        if (input.equals("tilfældig"))
        {
            return createRandom(n);
        }

        if (input.equals("sorteret"))
        {
            return createSorted(n);
        }

        return createReversed(n);
    }

    static Product[] createSorted(int n)
    {
        Product[] products = new Product[n];
        for (int i = 0; i < n; i++)
        {
            products[i] = new Product("Vare " + i, i);
        }
        return products;
    }

    static Product[] createReversed(int n)
    {
        Product[] products = new Product[n];
        for (int i = 0; i < n; i++)
        {
            products[i] = new Product("Vare " + i, n - i);
        }
        return products;
    }

    // Fast seed: samme "tilfældige" priser hver gang, så tallene kan sammenlignes mellem kørsler.
    static Product[] createRandom(int n)
    {
        Random random = new Random(42);
        Product[] products = new Product[n];
        for (int i = 0; i < n; i++)
        {
            products[i] = new Product("Vare " + i, random.nextInt(10 * n));
        }
        return products;
    }
}
