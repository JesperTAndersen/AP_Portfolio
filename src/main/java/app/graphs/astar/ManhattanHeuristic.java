package app.graphs.astar;

// Rækkeforskel + kolonneforskel: præcis det antal skridt, man skal gå, hvis der ingen mure er,
// fordi man kun kan gå lodret og vandret. Mure kan kun gøre vejen længere, så skønnet er aldrig for højt.
class ManhattanHeuristic implements Heuristic
{
    @Override
    public int estimate(MazeNode node, MazeNode destination)
    {
        return Math.abs(destination.getRow() - node.getRow())
                + Math.abs(destination.getCol() - node.getCol());
    }
}
