package app.graphs.dijkstra;

// Gemmer afstanden på indsættelsestidspunktet, så PriorityQueue kan sortere efter den.
class NodeWithDist implements Comparable<NodeWithDist>
{
    WeightedNode node;
    int dist;

    public NodeWithDist(WeightedNode node, int dist)
    {
        this.node = node;
        this.dist = dist;
    }

    @Override
    public int compareTo(NodeWithDist other)
    {
        return Integer.compare(this.dist, other.dist);
    }
}
