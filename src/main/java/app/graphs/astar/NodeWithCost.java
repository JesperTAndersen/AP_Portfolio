package app.graphs.astar;

// Gemmer g, h og f (distance, estimate, total) på indsættelsestidspunktet,
// så PriorityQueue kan sortere efter f.
class NodeWithCost implements Comparable<NodeWithCost>
{
    MazeNode node;
    int distance;
    int estimate;
    int total;

    public NodeWithCost(MazeNode node, int distance, int estimate)
    {
        this.node = node;
        this.distance = distance;
        this.estimate = estimate;
        this.total = distance + estimate;
    }

    // I et grid har mange felter samme f(total). Lavest h(skøn) først (tættest på målet),
    // derefter række og kolonne, så rækkefølgen er fast og den samme som i JS.
    @Override
    public int compareTo(NodeWithCost other)
    {
        if (total != other.total)
        {
            return Integer.compare(total, other.total);
        }
        if (estimate != other.estimate)
        {
            return Integer.compare(estimate, other.estimate);
        }
        if (node.getRow() != other.node.getRow())
        {
            return Integer.compare(node.getRow(), other.node.getRow());
        }
        return Integer.compare(node.getCol(), other.node.getCol());
    }
}
