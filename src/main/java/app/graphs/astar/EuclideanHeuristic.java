package app.graphs.astar;

class EuclideanHeuristic implements Heuristic
{
    @Override
    public int estimate(MazeNode node, MazeNode destination)
    {
        int rowDifference = destination.getRow() - node.getRow();
        int colDifference = destination.getCol() - node.getCol();
        return (int) Math.sqrt(rowDifference * rowDifference + colDifference * colDifference);
    }
}
