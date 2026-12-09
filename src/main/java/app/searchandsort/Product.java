package app.searchandsort;

public record Product(String name, int price)
{
    @Override
    public String toString()
    {
        return name + " (" + price + ")";
    }
}
