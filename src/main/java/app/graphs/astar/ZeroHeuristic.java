package app.graphs.astar;

// Intet skøn: f = g, så køen sorterer kun efter afstanden fra start. Det er præcis Dijkstra.
class ZeroHeuristic implements Heuristic
{
    @Override
    public int estimate(MazeNode node, MazeNode destination)
    {
        return 0;
    }
}
