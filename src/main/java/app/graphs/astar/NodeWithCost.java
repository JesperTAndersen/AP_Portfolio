package app.graphs.astar;

class NodeWithCost implements Comparable<NodeWithCost>
{
    MazeNode node;
    int distance; //g
    int estimate; //h
    int total; //f

    public NodeWithCost(MazeNode node, int distance, int estimate)
    {
        this.node = node;
        this.distance = distance;
        this.estimate = estimate;
        this.total = distance + estimate;
    }

    // Mange felter har samme f: fast tie-break (h, række, kolonne), så Java og JS vælger ens.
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
