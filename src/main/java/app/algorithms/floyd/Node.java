package app.algorithms.floyd;

class Node
{
    final String name;
    Node next;

    Node(String name)
    {
        this.name = name;
    }

    @Override
    public String toString()
    {
        return name;
    }
}
