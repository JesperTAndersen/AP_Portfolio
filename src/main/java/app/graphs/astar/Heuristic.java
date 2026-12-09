package app.graphs.astar;

// Strategy: h er det eneste, der skifter mellem A* og Dijkstra. findShortestPath() kalder bare
// heuristic.estimate(...) og ved ikke, hvilken af dem den har fået.
// Kravet til alle tre: skønnet må aldrig være større end den rigtige afstand, ellers kan A* vælge en for lang vej.
interface Heuristic
{
    int estimate(MazeNode node, MazeNode destination);
}
