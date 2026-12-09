package app.graphs.astar;

interface Heuristic
{
    int estimate(MazeNode node, MazeNode destination);
}
