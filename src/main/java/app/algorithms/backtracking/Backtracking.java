package app.algorithms.backtracking;

public class Backtracking
{
    private static final int N = 6;
    private static final int WALL = 0;
    private static final int GOAL = 3;
    private static final int[][] maze = {
            {1, 0, 1, 1, 1, 0},
            {1, 1, 1, 0, 1, 0},
            {0, 0, 1, 0, 1, 1},
            {0, 1, 1, 1, 0, 1},
            {0, 1, 0, 0, 0, 1},
            {0, 1, 1, 1, 1, 3}
    };
    private static final int[][] path = new int[N][N];
    private static final int[][] DIRECTIONS = {{1, 0}, {0, 1}, {-1, 0}, {0, -1}};

    public static void main(String[] args)
    {
        if (solveMaze(0, 0))
        {
            printPath();
        }
        else
        {
            System.out.println("Ingen løsning fundet.");
        }
    }

    private static boolean solveMaze(int row, int col)
    {
        if (canMove(row, col))
        {
            path[row][col] = 1;

            if (maze[row][col] == GOAL) return true;

            for (int[] direction : DIRECTIONS)
            {
                int neighborRow = row + direction[0];
                int neighborCol = col + direction[1];

                if (solveMaze(neighborRow, neighborCol)) return true;
            }

            path[row][col] = 0;
            return false;
        }

        return false;
    }

    private static boolean canMove(int row, int col)
    {
        if (row < 0 || row >= N || col < 0 || col >= N) return false;

        if (maze[row][col] == WALL) return false;

        if (path[row][col] == 1) return false;

        return true;
    }

    private static void printPath()
    {
        for (int i = 0; i < N; i++)
        {
            for (int j = 0; j < N; j++)
            {
                System.out.print(path[i][j] + " ");
            }
            System.out.println();
        }
    }
}
