package app.graphs.astar;

// Luftlinjen (Pythagoras). Aldrig længere end Manhattan, så den overvurderer heller ikke, men den
// undervurderer mere, fordi man ikke kan gå skråt i labyrinten. Derfor udforsker A* flere felter med den.
class EuclideanHeuristic implements Heuristic
{
    @Override
    public int estimate(MazeNode node, MazeNode destination)
    {
        int rowDifference = destination.getRow() - node.getRow();
        int colDifference = destination.getCol() - node.getCol();
        // (int) runder ned: et skøn der rundes ned, er stadig aldrig for højt, og f forbliver et heltal.
        return (int) Math.sqrt(rowDifference * rowDifference + colDifference * colDifference);
    }
}
