package app.graphs.astar;

import java.util.*;

public class AStar
{
    private static final int ROAD = 0;
    private static final int[][] GRID = {
            {0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0},
            {1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0},
            {0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0},
            {0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0},
            {0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0},
            {0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0},
            {0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0},
            {0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0},
            {0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0},
            {0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0},
            {0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0},
    };
    private static final int ROWS = GRID.length;
    private static final int COLS = GRID[0].length;
    private static final int[][] DIRECTIONS = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};
    private static final int STEP_COST = 1;

    public static void main(String[] args)
    {
        Map<String, MazeNode> cities = createCities(createGraph());
        MazeNode source = cities.get("Vestby");
        MazeNode destination = cities.get("Østby");

        System.out.println("A* med Manhattan:");
        findShortestPath(source, destination, true);

        System.out.println("Samme kode med h = 0 (= Dijkstra):");
        findShortestPath(source, destination, false);
    }

    public static void findShortestPath(MazeNode source, MazeNode destination, boolean useHeuristic)
    {
        Map<MazeNode, Integer> distances = new HashMap<>();
        Map<MazeNode, MazeNode> prev = new HashMap<>();
        Set<MazeNode> visited = new HashSet<>();
        PriorityQueue<NodeWithCost> queue = new PriorityQueue<>();

        distances.put(source, 0);
        int startEstimate = estimate(source, destination, useHeuristic);
        queue.add(new NodeWithCost(source, 0, startEstimate));

        while (!queue.isEmpty())
        {
            NodeWithCost current = queue.poll();

            if (visited.contains(current.node))
            {
                continue;
            }
            visited.add(current.node);

            if (current.node.equals(destination))
            {
                break;
            }

            for (MazeNode next : current.node.getNeighbors())
            {
                if (visited.contains(next))
                {
                    continue;
                }
                int newDistance = current.distance + STEP_COST;

                if (newDistance < distances.getOrDefault(next, Integer.MAX_VALUE))
                {
                    distances.put(next, newDistance);
                    prev.put(next, current.node);
                    int estimate = estimate(next, destination, useHeuristic);
                    queue.add(new NodeWithCost(next, newDistance, estimate));
                }
            }
        }

        if (!visited.contains(destination))
        {
            System.out.println("Ingen vej fra " + source + " til " + destination);
            return;
        }

        List<MazeNode> path = buildPath(prev, destination);
        System.out.println("Korteste vej: " + path);
        System.out.println("Antal skridt: " + distances.get(destination));
        System.out.println("Udforskede felter: " + visited.size());
    }

    private static List<MazeNode> buildPath(Map<MazeNode, MazeNode> prev, MazeNode destination)
    {
        List<MazeNode> path = new ArrayList<>();
        MazeNode step = destination;
        while (step != null)
        {
            path.add(0, step);
            step = prev.get(step);
        }
        return path;
    }

    // h: Manhattan-afstanden, som aldrig overvurderer, fordi man kun kan gå lodret og vandret.
    // Uden skøn (h = 0) bestemmer g alene rækkefølgen, og så er A* præcis Dijkstra.
    private static int estimate(MazeNode node, MazeNode destination, boolean useHeuristic)
    {
        if (!useHeuristic)
        {
            return 0;
        }
        return Math.abs(destination.getRow() - node.getRow())
                + Math.abs(destination.getCol() - node.getCol());
    }

    public static MazeNode[][] createGraph()
    {
        MazeNode[][] nodes = new MazeNode[ROWS][COLS];
        for (int row = 0; row < ROWS; row++)
        {
            for (int col = 0; col < COLS; col++)
            {
                if (isRoad(row, col))
                {
                    nodes[row][col] = new MazeNode(row, col);
                }
            }
        }

        // Urettede veje: hver vej-celle forbindes med de vej-celler, den grænser op til.
        for (int row = 0; row < ROWS; row++)
        {
            for (int col = 0; col < COLS; col++)
            {
                if (!isRoad(row, col))
                {
                    continue;
                }

                for (int[] direction : DIRECTIONS)
                {
                    int neighborRow = row + direction[0];
                    int neighborCol = col + direction[1];

                    if (isRoad(neighborRow, neighborCol))
                    {
                        nodes[row][col].addNeighbor(nodes[neighborRow][neighborCol]);
                    }
                }
            }
        }
        return nodes;
    }

    private static boolean isRoad(int row, int col)
    {
        return row >= 0 && row < ROWS && col >= 0 && col < COLS && GRID[row][col] == ROAD;
    }

    public static Map<String, MazeNode> createCities(MazeNode[][] nodes)
    {
        Map<String, MazeNode> cities = new HashMap<>();
        cities.put("Nordby", nodes[0][6]);
        cities.put("Østby", nodes[6][10]);
        cities.put("Vestby", nodes[4][0]);
        cities.put("Sydby", nodes[10][4]);
        return cities;
    }
}
