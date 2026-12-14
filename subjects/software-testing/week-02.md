---
layout: page
title: "Software Testing - Week 2"
subject: software-testing
week: 2
status: draft
---

# Software Testing - Week 2: Graphs, Graph Algorithms and Coverage Criteria

Sources: the ebook's Chapter 2 (and 3.2 for data flow), your Week 2 Excalidraw notes, and the ebook's PYQ chapters on detours and subsumption. The Week 2 lecture PPTs have not been added yet. When they are, anything here that disagrees with them gets changed.

Every diagram with **Prev / Next** buttons is a step-through. Click Next and watch the path being drawn.

**Contents:** [2.1 Graphs](#21-basics-of-graphs) · [2.2 Graph algorithms](#22-fundamental-graph-algorithms) · [2.3 Coverage criteria](#23-structural-graph-coverage-criteria) · [2.4 Coverage algorithms](#24-algorithms-for-structural-graph-coverage) · [2.5 Data flow](#25-data-flow-coverage-criteria) · [Quick revision](#26-week-2-quick-revision) · [Self-check](#self-check)

## 2.1 Basics of Graphs

### 2.1.1 Why graphs in software testing?

> Picture a road map. Junctions are dots, roads are lines. To check every road was built, you drive a tour that uses every road at least once. To check every junction, you visit every junction once. To check every turn, you drive every two-road combination.
{: .intuition}

> Graph-based testing is: we model the program (or design, or specification) as a graph and then design test cases that traverse it according to a chosen coverage criterion.
{: .my-notes}

Almost everything in software can be drawn as a graph:
- **Control flow graph (CFG)** of a method: nodes are blocks of statements, edges are possible jumps.
- **Call graph**: nodes are methods, edges are "calls".
- **Class diagram**: nodes are classes, edges are inheritance or association.
- **Finite state machine (FSM)**: nodes are states, edges are transitions.
- **Use-case / activity diagram**: nodes are activities, edges are flows.

### 2.1.2 The Königsberg bridge problem

In 1736 Leonhard Euler asked: can you walk through Königsberg crossing each of its 7 bridges exactly once? He proved you can't, and graph theory started there.

### 2.1.3 Formal definition of a graph

> A graph is a tuple $$G = (V, E)$$ where
> - $$V$$ is a set of **nodes / vertices**.
> - $$E \subseteq (V \times V)$$ is a set of **edges**.
{: .definition}

### 2.1.4 Directed vs undirected graphs

- **Undirected**: edges have no arrow. The edge between $$u$$ and $$v$$ is the unordered pair $$\{u, v\}$$.
- **Directed (digraph)**: edges have arrows. $$(u, v)$$ is an ordered pair, and $$(v, u)$$ may not exist.

> In software testing we almost always use **directed** graphs. A **control flow graph**, for example, has a clear "from" and "to".
{: .my-notes}

### 2.1.5 Self-loops, degree, in-degree, out-degree

- A **self-loop** is an edge from a node to itself.
- **Degree** (undirected): number of edges touching the node.
- **In-degree** (directed): edges coming in. **Out-degree**: edges going out.

> A node $$r$$ with edges from $$p$$, from $$q$$ and a self-loop: in-degree$$(r) = 3$$, out-degree$$(r) = 1$$ (the self-loop counts both ways).
{: .worked}

### 2.1.6 Initial and final nodes

> - $$N_0 \subseteq V$$: **initial nodes**, where execution can start. A method's CFG has exactly one. Design graphs may have several.
> - $$N_f \subseteq V$$: **final nodes**, where execution can end.
> - A graph is testable only if both $$N_0$$ and $$N_f$$ are non-empty.
{: .definition}

In the diagrams on this page, an initial node is **amber** and a final node has a **double ring**.

### 2.1.7 Paths, length, sub-paths

> A **path** in a graph is a sequence of nodes $$[n_1, n_2, \dots, n_k]$$ such that every consecutive pair $$(n_i, n_{i+1})$$ is an edge in $$E$$.
> - The **length** of a path is the number of *edges*, i.e. $$k - 1$$.
> - A *single node* $$[n]$$ is a path of length 0.
> - A *single edge* $$[a, b]$$ is a path of length 1.
> - Path $$p$$ is a **sub-path** of path $$q$$ if $$p$$ appears as a contiguous sub-sequence of nodes in $$q$$.
{: .definition}

> Length counts **edges, not nodes**. $$[1, 2, 3]$$ has 3 nodes but length 2.
{: .quiz-trap}

### 2.1.8 Test paths, reachability, syntactic vs semantic

> - A **test path** starts at an initial node and ends at a final node.
> - A node, edge or path is **reachable** from $$n_0$$ if some path from $$n_0$$ leads to it.
> - A path is **syntactically reachable** (also called *feasible in graph*) if such a path simply exists in the graph.
> - It is **semantically reachable** (or *executable / feasible*) if some real input value actually drives the program along that path.
{: .definition}

> A path may exist on paper (syntactic) but be unreachable in reality (semantic) because the predicates on its edges contradict each other. Example: a path that needs both `x > 0` and `x < 0` at the same time. *Infeasibility* is the technical term.
{: .intuition}

### 2.1.9 Tours, sidetrips and detours

> - Path $$p$$ **tours** sub-path $$q$$ if $$q$$ is itself a sub-path of $$p$$.
> - Path $$p$$ **tours with a sidetrip** from node $$n_i$$ if it leaves $$q$$ at $$n_i$$ and *returns to the same* $$n_i$$ before continuing.
> - Path $$p$$ **tours with a detour** from $$n_i$$ if it leaves $$q$$ at $$n_i$$ and *returns at a later node* of $$q$$, skipping the edge it should have taken.
{: .definition}

> **Sidetrip = round trip.** You leave node $$n_i$$, wander around, and come back to $$n_i$$.
>
> **Detour = short-cut.** You leave node $$n_i$$, wander around, and re-enter $$q$$ at a later node.
{: .remember}

> Sidetrip comes back to the **S**ame node. Detour comes back at a **D**ifferent (later) node.
{: .memory-trick}

<script type="application/json" class="graph-demo">
{"title": "Touring q = [1, 2, 4]: direct, sidetrip, detour",
 "nodes": {"1": [40, 50], "2": [150, 50], "4": [270, 50], "3": [210, 140]},
 "edges": [["1","2"], ["2","4"], ["2","3"], ["3","2"], ["3","4"]],
 "initial": ["1"], "final": ["4"],
 "steps": [
  {"alt": ["1","2","4"], "text": "We want to tour the sub-path <b>q = [1, 2, 4]</b>, shown dashed orange."},
  {"alt": ["1","2","4"], "path": ["1","2","4"], "text": "Test path <b>[1, 2, 4]</b> contains q exactly, as one unbroken piece. That is a <b>direct tour</b>."},
  {"alt": ["1","2","4"], "path": ["1","2","3","2","4"], "text": "Test path <b>[1, 2, 3, 2, 4]</b>: at node 2 it leaves q, visits 3, and comes back to the <b>same node 2</b>. Then it takes the edge (2, 4) as q wants. That is a <b>sidetrip</b>: every <i>edge</i> of q is still used, in order."},
  {"alt": ["1","2","4"], "path": ["1","2","3","4"], "text": "Test path <b>[1, 2, 3, 4]</b>: it leaves q at 2 and rejoins at <b>4, a later node</b>. The edge (2, 4) is never used. That is a <b>detour</b>: every <i>node</i> of q appears in order, but not every edge."},
  {"alt": ["1","2","4"], "text": "Every sidetrip is also a detour (if all of q's edges are used, all of its nodes are too), but a detour is not a sidetrip. So: <b>direct tour</b> is strictest, then <b>sidetrip</b>, then <b>detour</b>."}
 ]}
</script>

> The ebook says a detour "returns to some later node $$n_j$$ (skipping the intermediate sub-path)". The textbook this course follows (Ammann and Offutt) is stricter:
> - **Tour with sidetrips**: every **edge** of $$q$$ appears in $$p$$, in the same order.
> - **Tour with detours**: every **node** of $$q$$ appears in $$p$$, in the same order. So the detour rejoins at the *next* node of $$q$$ and skips one edge. It does not skip nodes.
>
> In every PYQ in the ebook the re-entry is the next node of $$q$$, so both versions give the same answer there.
{: .check}

> **"Detour but not sidetrip"** comes up in almost every Quiz 1. Find where the test path leaves $$q$$. If it comes back to the same node, it's a sidetrip. If it comes back at the next node of $$q$$, having skipped an edge of $$q$$, it's a detour.
>
> PYQ: prime path $$[1, 2, 4]$$, test path $$P = [1, 2, 3, 2, 4, 2, 3, 4]$$. The sub-path $$[1, 2, 3, 4]$$ is a detour: it leaves at 2 and rejoins at 4, and never uses edge $$(2, 4)$$.
{: .exam-tip}

## 2.2 Fundamental Graph Algorithms

### 2.2.1 Graph representations

> **GRAPH REPRESENTATIONS**
> - **adjacency matrix**: a $$V \times V$$ matrix
> - **adjacency list**: an array of length $$V$$, each entry pointing to a linked list of neighbours
>
> **BFS**: finds the shortest path. Uses a **queue**.
>
> **DFS**: topological sort, cycle detection, computing strongly connected components. Uses a **stack**.
>
> Runtime of both is $$O(V + E)$$ when using adjacency lists. With an adjacency matrix the runtime is $$O(V^2)$$.
{: .my-notes}

| | Adjacency matrix | Adjacency list |
|---|---|---|
| Space | $$\Theta(V^2)$$ | $$\Theta(V + E)$$ |
| Is $$(u, v)$$ an edge? | $$O(1)$$ | $$O(\text{deg}(u))$$ |
| Best for | dense graphs | sparse graphs (most programs) |

### 2.2.2 Breadth-first search (BFS)

BFS explores level by level from a source $$s$$: every node at distance $$k$$ is visited before any node at distance $$k + 1$$.

```
BFS(G, s):
  mark every vertex UNVISITED
  Q := empty queue; Q.enqueue(s); mark s VISITED
  while Q not empty:
    v := Q.dequeue()
    for each neighbour w of v:
      if w is UNVISITED:
        mark w VISITED
        Q.enqueue(w)
```

<script type="application/json" class="graph-demo">
{"title": "BFS from node 1 (neighbours taken in number order)",
 "nodes": {"1": [40, 90], "2": [150, 40], "3": [150, 140], "4": [260, 90], "5": [370, 90]},
 "edges": [["1","2"], ["1","3"], ["2","4"], ["3","4"], ["4","5"]],
 "steps": [
  {"cur": "1", "labels": {"1": "d=0"}, "text": "Start: mark 1 visited and put it in the queue. <b>Queue: [1]</b>"},
  {"cur": "1", "mark": ["1","2","3"], "edges": [["1","2"],["1","3"]], "labels": {"1": "d=0", "2": "d=1", "3": "d=1"}, "text": "Dequeue 1. Its neighbours 2 and 3 are new, so mark them and enqueue them. <b>Queue: [2, 3]</b>"},
  {"cur": "2", "mark": ["1","2","3","4"], "edges": [["1","2"],["1","3"],["2","4"]], "labels": {"1": "d=0", "2": "d=1", "3": "d=1", "4": "d=2"}, "text": "Dequeue 2. Neighbour 4 is new: mark and enqueue. <b>Queue: [3, 4]</b>"},
  {"cur": "3", "mark": ["1","2","3","4"], "edges": [["1","2"],["1","3"],["2","4"]], "labels": {"1": "d=0", "2": "d=1", "3": "d=1", "4": "d=2"}, "text": "Dequeue 3. Its neighbour 4 is already visited, so nothing happens. <b>Queue: [4]</b>"},
  {"cur": "4", "mark": ["1","2","3","4","5"], "edges": [["1","2"],["1","3"],["2","4"],["4","5"]], "labels": {"1": "d=0", "2": "d=1", "3": "d=1", "4": "d=2", "5": "d=3"}, "text": "Dequeue 4. Neighbour 5 is new. <b>Queue: [5]</b>"},
  {"mark": ["1","2","3","4","5"], "edges": [["1","2"],["1","3"],["2","4"],["4","5"]], "labels": {"1": "d=0", "2": "d=1", "3": "d=1", "4": "d=2", "5": "d=3"}, "text": "Dequeue 5. Queue empty, done. Visit order <b>1, 2, 3, 4, 5</b>. The blue edges form the BFS tree, and each d is the <b>fewest edges</b> from 1. That's why BFS finds shortest paths."}
 ]}
</script>

### 2.2.3 Depth-first search (DFS)

DFS goes as deep as it can, then backtracks. The textbook version (CLRS, used in the lectures) also records two **timestamps** for every node, and colours nodes as it goes:

- **White**: not discovered yet.
- **Gray**: discovered (`u.d` set) but not finished. It is still on the stack.
- **Black**: finished (`u.f` set). All its neighbours have been explored.

```
DFS-Visit(u):
  time = time + 1; u.d = time; u.color = GRAY      // discovered
  for each neighbour v of u:
    if v.color == WHITE:
      DFS-Visit(v)                                // (u, v) is a tree edge
  u.color = BLACK; time = time + 1; u.f = time    // finished
```

Runtime: $$O(V + E)$$. DFS is the backbone of topological sort, cycle detection and strongly connected components.

> Both BFS and DFS run in $$\Theta(V + E)$$ with adjacency lists. With an adjacency matrix it becomes $$\Theta(V^2)$$.
{: .exam-tip}

#### Classifying edges during DFS

> - **Tree edges** are edges in the depth-first forest $$G_\pi$$. Edge $$(u, v)$$ is a tree edge if $$v$$ was first discovered by exploring edge $$(u, v)$$.
> - **Back edges** connect a vertex $$u$$ to an **ancestor** $$v$$ in a depth-first tree. Self-loops count as back edges.
> - **Forward edges** are non-tree edges connecting a vertex $$u$$ to a **descendant** $$v$$ in a depth-first tree.
> - **Cross edges** are all other edges.
{: .definition}

What this means in plain words: DFS builds a family tree. A **tree edge** is how a child was found. A **back edge** points up to a parent or grandparent that is still being explored. A **forward edge** points down to a child or grandchild that was already found another way. A **cross edge** points sideways to a node in a different branch that is already finished.

You don't need to draw the tree to classify an edge. Look at the colour of $$v$$ at the moment DFS looks at the edge $$(u, v)$$:

| Colour of $$v$$ when $$(u, v)$$ is explored | Edge type |
|---|---|
| White (never seen) | **Tree** |
| Gray (still on the stack, so it's an ancestor) | **Back** |
| Black, and $$u.d < v.d$$ ($$v$$ was discovered after $$u$$) | **Forward** |
| Black, and $$u.d > v.d$$ ($$v$$ was discovered before $$u$$) | **Cross** |

<script type="application/json" class="graph-demo">
{"title": "DFS from 1, classifying every edge (labels are d / f times)",
 "nodes": {"1": [50, 50], "2": [220, 50], "3": [220, 190], "4": [50, 190]},
 "edges": [["1","2"], ["2","3"], ["3","1"], ["1","3"], ["1","4"], ["4","3"]],
 "labelPos": {"1": "above", "2": "above", "3": "below", "4": "below"},
 "steps": [
  {"cur": "1", "on": ["1"], "labels": {"1": "1/"}, "text": "Discover 1 at time 1. It turns gray (blue here). <b>Stack: [1]</b>. Its neighbours, in order, are 2, 3, 4."},
  {"cur": "2", "on": ["1","2"], "tags": [["1","2","tree"]], "labels": {"1": "1/", "2": "2/"}, "text": "Edge (1, 2): 2 is white, so it's a <b>tree edge</b>. Discover 2 at time 2. <b>Stack: [1, 2]</b>"},
  {"cur": "3", "on": ["1","2","3"], "tags": [["1","2","tree"],["2","3","tree"]], "labels": {"1": "1/", "2": "2/", "3": "3/"}, "text": "Edge (2, 3): 3 is white, so it's a <b>tree edge</b>. Discover 3 at time 3. <b>Stack: [1, 2, 3]</b>"},
  {"cur": "3", "on": ["1","2","3"], "tags": [["1","2","tree"],["2","3","tree"],["3","1","back"]], "labels": {"1": "1/", "2": "2/", "3": "3/"}, "text": "Edge (3, 1): 1 is <b>gray</b>, still on the stack, so it's an ancestor of 3. That's a <b>back edge</b>. A back edge means the graph has a <b>cycle</b> (1, 2, 3, 1)."},
  {"cur": "2", "on": ["1","2"], "mark": ["3"], "tags": [["1","2","tree"],["2","3","tree"],["3","1","back"]], "labels": {"1": "1/", "2": "2/", "3": "3/4"}, "text": "3 has no more neighbours: it finishes at time 4 and turns black (green here). Pop it. Back at 2: nothing left, so 2 finishes at time 5."},
  {"cur": "1", "on": ["1"], "mark": ["2","3"], "tags": [["1","2","tree"],["2","3","tree"],["3","1","back"],["1","3","forward"]], "labels": {"1": "1/", "2": "2/5", "3": "3/4"}, "text": "Back at 1, edge (1, 3): 3 is <b>black</b> and was discovered <i>after</i> 1 (3 &gt; 1). It is 1's grandchild in the tree, so this is a <b>forward edge</b>."},
  {"cur": "4", "on": ["1","4"], "mark": ["2","3"], "tags": [["1","2","tree"],["2","3","tree"],["3","1","back"],["1","3","forward"],["1","4","tree"]], "labels": {"1": "1/", "2": "2/5", "3": "3/4", "4": "6/"}, "text": "Edge (1, 4): 4 is white, so it's a <b>tree edge</b>. Discover 4 at time 6. <b>Stack: [1, 4]</b>"},
  {"cur": "4", "on": ["1","4"], "mark": ["2","3"], "tags": [["1","2","tree"],["2","3","tree"],["3","1","back"],["1","3","forward"],["1","4","tree"],["4","3","cross"]], "labels": {"1": "1/", "2": "2/5", "3": "3/4", "4": "6/"}, "text": "Edge (4, 3): 3 is <b>black</b> and was discovered <i>before</i> 4 (3 &lt; 6). 3 is in a different branch, neither ancestor nor descendant of 4, so this is a <b>cross edge</b>."},
  {"mark": ["1","2","3","4"], "tags": [["1","2","tree"],["2","3","tree"],["3","1","back"],["1","3","forward"],["1","4","tree"],["4","3","cross"]], "labels": {"1": "1/8", "2": "2/5", "3": "3/4", "4": "6/7"}, "text": "4 finishes at 7, and 1 finishes at 8. Every edge is now classified: 3 tree, 1 back, 1 forward, 1 cross. Notice the times nest like brackets: 1 is (1 ... 8), and inside it 2 is (2 ... 5) and 4 is (6 ... 7)."}
 ]}
</script>

> **Gray means back.** If $$v$$ is gray when you reach it, you've found a loop back to someone still on the stack. A directed graph has a cycle **if and only if** DFS finds a back edge.
{: .remember}

> In an **undirected** graph DFS only ever produces tree edges and back edges. Forward and cross edges can't happen.
{: .quiz-trap}

**Topological sort** (from your notes): for a directed graph with no cycles, run DFS and list the nodes in **decreasing finish time**. Every edge then points from earlier in the list to later.

### 2.2.4 Reachability and connectivity

> - Running BFS or DFS from $$s$$ gives exactly the set of vertices **reachable** from $$s$$.
> - An undirected graph is **connected** if every vertex is reachable from every other vertex.
> - A directed graph is **strongly connected** if for every pair $$u, v$$, both $$u \to v$$ and $$v \to u$$ paths exist.
> - A directed graph is **weakly connected** if the underlying undirected graph is connected.
{: .definition}

In plain words:
- **Strongly connected**: you can drive from anywhere to anywhere **obeying the one-way signs**.
- **Weakly connected**: you can only do it if you **ignore the one-way signs**. Every node is joined to the rest, but some journeys are impossible following the arrows.
- "Underlying undirected graph" just means: rub out all the arrowheads.
- Strongly connected always implies weakly connected. The reverse is false.

<script type="application/json" class="graph-demo">
{"title": "Strongly vs weakly connected",
 "nodes": {"1": [50, 50], "2": [190, 50], "3": [120, 160], "4": [280, 160]},
 "edges": [["1","2"], ["2","3"], ["3","1"], ["3","4"]],
 "labelPos": {"1": "above", "2": "above"},
 "steps": [
  {"path": ["1","2","3"], "text": "From <b>1</b>, following arrows, we reach 2 and 3."},
  {"path": ["2","3","1"], "text": "From <b>2</b> we reach 3 and 1."},
  {"path": ["3","1","2"], "mark": ["1","2","3"], "text": "From <b>3</b> we reach 1 and 2. So every pair in {1, 2, 3} has a path <b>both ways</b>: on its own, {1, 2, 3} is <b>strongly connected</b>."},
  {"path": ["3","4"], "cur": "4", "text": "3 reaches 4. But <b>4 has no outgoing edge</b>, so nothing can be reached from 4, and there is no path 4 to 1. So the whole graph is <b>not strongly connected</b>."},
  {"mark": ["1","2","3","4"], "text": "Rub out the arrowheads: now every node is joined to every other. So the whole graph is <b>weakly connected</b>."},
  {"mark": ["1","2","3","4"], "labels": {"1": "SCC A", "2": "SCC A", "3": "SCC A", "4": "SCC B"}, "text": "Its <b>strongly connected components</b> (the largest groups that are strongly connected) are <b>{1, 2, 3}</b> and <b>{4}</b>. A single node on its own is always an SCC."}
 ]}
</script>

#### Strongly connected components (SCC)

> A **strongly connected component** is a largest possible group of nodes in which every node can reach every other node following the arrows. Every directed graph splits into SCCs with no overlap, and each node is in exactly one.
{: .definition}

The algorithm from the lectures (it's called Kosaraju's algorithm):

```
STRONGLY-CONNECTED-COMPONENTS(G)
1  call DFS(G) to compute finishing times u.f for each vertex u
2  compute G^T
3  call DFS(G^T), but in the main loop of DFS,
   consider the vertices in order of decreasing u.f (as computed in line 1)
4  output the vertices of each tree in the depth-first forest
   formed in line 3 as a separate SCC
```

Line by line:
1. **DFS on G, recording finish times.** The node that finishes last is in a "source" component, one that no other component has an arrow into.
2. **$$G^T$$ (G transpose)** is the same graph with **every arrow reversed**. Reversing arrows doesn't change which nodes can reach each other inside a component, because they had paths both ways anyway. But it flips the arrows between components.
3. **DFS on $$G^T$$, starting from the highest finish time.** That start node is in a source component of $$G$$. In $$G^T$$ the arrows out of that component now point *into* it, so DFS cannot leak out. It explores exactly that one component and gets stuck.
4. **Each DFS tree from line 3 is one SCC.**

<script type="application/json" class="graph-demo">
{"title": "SCC step 1: DFS on G and record finish times (d / f)",
 "nodes": {"1": [40, 50], "2": [160, 50], "3": [100, 160], "4": [230, 160], "5": [360, 160], "6": [360, 50]},
 "labelPos": {"1": "above", "2": "above", "6": "above"},
 "edges": [["1","2"], ["2","3"], ["3","1"], ["3","4"], ["4","5"], ["5","4"], ["5","6"]],
 "steps": [
  {"text": "Graph G. Goal: find its strongly connected components. Run DFS from 1, taking neighbours in number order."},
  {"path": ["1","2","3","4","5","6"], "labels": {"1": "1/", "2": "2/", "3": "3/", "4": "4/", "5": "5/", "6": "6/"}, "text": "DFS goes 1, 2, 3, then (3, 1) hits gray 1 (a back edge), so it moves on to 4, 5, and (5, 4) hits gray 4, so it moves on to 6. Discovery times 1 to 6."},
  {"path": ["1","2","3","4","5","6"], "mark": ["1","2","3","4","5","6"], "labels": {"1": "1/12", "2": "2/11", "3": "3/10", "4": "4/9", "5": "5/8", "6": "6/7"}, "text": "Nothing is left to explore, so nodes finish in reverse: 6 at 7, 5 at 8, 4 at 9, 3 at 10, 2 at 11, 1 at 12. <b>Decreasing finish order: 1, 2, 3, 4, 5, 6.</b> Now reverse every edge, in the next diagram."}
 ]}
</script>

<script type="application/json" class="graph-demo">
{"title": "SCC steps 2 to 4: DFS on G^T (every arrow reversed)",
 "nodes": {"1": [40, 50], "2": [160, 50], "3": [100, 160], "4": [230, 160], "5": [360, 160], "6": [360, 50]},
 "labelPos": {"1": "above", "2": "above", "6": "above"},
 "edges": [["2","1"], ["3","2"], ["1","3"], ["4","3"], ["5","4"], ["4","5"], ["6","5"]],
 "labels": {"1": "f=12", "2": "f=11", "3": "f=10", "4": "f=9", "5": "f=8", "6": "f=7"},
 "steps": [
  {"text": "This is <b>G<sup>T</sup></b>: the same graph with every arrow reversed. The labels are the finish times from step 1."},
  {"path": ["1","3","2"], "mark": ["1","2","3"], "text": "Start at the highest finish time, <b>1</b>. From 1 we reach 3, then 2. 2 only points back to 1. In G the edge 3 to 4 led <i>out</i> of this group, but in G<sup>T</sup> it is 4 to 3, pointing <i>in</i>. So DFS is stuck. <b>SCC 1 = {1, 2, 3}</b>"},
  {"path": ["4","5"], "mark": ["1","2","3","4","5"], "text": "Next unvisited node with the highest finish time: <b>4</b>. 4 to 3 leads to an already-visited node, so skip it. 4 to 5 is new. 5 to 4 is visited. Stuck. <b>SCC 2 = {4, 5}</b>"},
  {"cur": "6", "mark": ["1","2","3","4","5","6"], "text": "Next: <b>6</b>. Its only edge, 6 to 5, goes to a visited node. <b>SCC 3 = {6}</b>"},
  {"mark": ["1","2","3","4","5","6"], "labels": {"1": "SCC 1", "2": "SCC 1", "3": "SCC 1", "4": "SCC 2", "5": "SCC 2", "6": "SCC 3"}, "text": "Each DFS tree in G<sup>T</sup> is one SCC: <b>{1, 2, 3}, {4, 5}, {6}</b>. Total cost: two DFS runs plus reversing the edges, so still O(V + E)."}
 ]}
</script>

> 1. DFS on G, note finish times.
> 2. Flip all arrows.
> 3. DFS again, **biggest finish time first**.
> 4. Each tree = one SCC.
>
> "Finish, Flip, Finish-order DFS, Forest."
{: .memory-trick}

> If you squash each SCC into a single node, the result never has a cycle (it's a DAG). If two SCCs could reach each other, they'd be one SCC.
{: .remember}

### 2.2.5 Cycles and simple paths

> - A **simple path** is a path in which *no node appears twice*, *except possibly* the first and the last node may coincide (allowing simple cycles).
> - A **cycle** is a simple path whose first and last node are the same.
> - A **prime path** is a simple path that is *not a proper sub-path* of any other simple path. Equivalently, a *maximal simple path*.
{: .definition}

> $$[1, 2, 3, 1]$$ **is** simple: the repeat is only at the two ends. $$[1, 2, 1, 3]$$ is **not**: node 1 repeats in the middle.
{: .quiz-trap}

## 2.3 Structural Graph Coverage Criteria

### 2.3.1 Coverage criterion: the general form

> A **graph coverage criterion** $$C$$ takes a graph $$G$$ and outputs a set of test requirements $$TR(C, G)$$. A test set $$T$$ *satisfies* $$C$$ on $$G$$ iff every test requirement in $$TR(C, G)$$ is *toured* by at least one test path in $$T$$.
{: .definition}

A **test requirement** is the thing you must cover: a node, an edge, a pair of edges, or a prime path. A **test path** is what you actually run.

### 2.3.2 Node Coverage (NC)

> **NC**: $$TR$$ contains every reachable node. Some test path must visit each one.
{: .definition}

<script type="application/json" class="graph-demo">
{"title": "Node and edge coverage on the diamond",
 "nodes": {"1": [150, 30], "2": [60, 110], "3": [240, 110], "4": [150, 190]},
 "edges": [["1","2"], ["1","3"], ["2","4"], ["3","4"]],
 "initial": ["1"], "final": ["4"],
 "steps": [
  {"text": "Consider this small CFG. TR<sub>NC</sub> = {1, 2, 3, 4} and TR<sub>EC</sub> = {(1,2), (1,3), (2,4), (3,4)}."},
  {"path": ["1","2","4"], "text": "t<sub>1</sub> = <b>[1, 2, 4]</b> visits {1, 2, 4} and edges (1,2), (2,4). Alone it gives NC = 3/4 = <b>75%</b> and EC = 2/4 = <b>50%</b>."},
  {"path": ["1","3","4"], "mark": ["1","2","4"], "text": "t<sub>2</sub> = <b>[1, 3, 4]</b> adds node 3 and edges (1,3), (3,4)."},
  {"mark": ["1","2","3","4"], "edges": [["1","2"],["2","4"],["1","3"],["3","4"]], "text": "Together {t<sub>1</sub>, t<sub>2</sub>} cover all four nodes <b>and</b> all four edges. Here NC and EC need the same two tests."}
 ]}
</script>

### 2.3.3 Edge Coverage (EC)

> **EC**: $$TR$$ contains every path of length **up to 1**, which is effectively every edge in $$G$$.
{: .definition}

> Why "length up to 1" and not just "every edge"? So that **EC subsumes NC**. A path of length 0 is a single node. Without that wording, a node with no edges at all could be skipped and the graph would still be "100% edge covered".
{: .intuition}

<script type="application/json" class="graph-demo">
{"title": "Why NC does not give you EC",
 "nodes": {"1": [40, 120], "2": [160, 40], "3": [280, 120]},
 "edges": [["1","2"], ["2","3"], ["1","3"]],
 "initial": ["1"], "final": ["3"],
 "steps": [
  {"text": "An if-statement with no else: 1 is the decision, 2 is the then-block, 3 is after the if. Edge (1, 3) is the 'condition false' route."},
  {"path": ["1","2","3"], "text": "One test path, <b>[1, 2, 3]</b>, visits every node: NC = <b>100%</b>."},
  {"path": ["1","2","3"], "alt": ["1","3"], "text": "But edge <b>(1, 3)</b> is never taken: EC = 2/3 = <b>67%</b>. You never tested what happens when the condition is false. This is why NC does not subsume EC."},
  {"path": ["1","3"], "mark": ["1","2","3"], "text": "Add <b>[1, 3]</b> and EC reaches 100%."}
 ]}
</script>

> The ebook's reason for "NC does not subsume EC" is "multiple edges connect the same pair". The usual and clearer reason is the one above: an `if` with no `else`. You can visit every node and still never take the false branch.
{: .check}

### 2.3.4 Edge-Pair Coverage (EPC)

> **EPC**: $$TR$$ contains every path of length *up to 2*, i.e. every *pair of consecutive edges* in $$G$$.
{: .definition}

> NC = paths of length 0. EC = length ≤ 1. EPC = length ≤ 2. CPC = all paths.
{: .remember}

On the diamond above, the edge-pairs are $$[1,2,4]$$ and $$[1,3,4]$$, so the same two tests give EPC as well. EPC starts to need more tests once there are **loops**, because it forces you to test how one iteration hands over to the next (see 2.4.5).

### 2.3.5 Complete Path Coverage (CPC)

> Demand that *every* possible test path be toured. In graphs with loops this is *infinite*, and therefore *infeasible in practice*.
{: .definition}

**Specified Path Coverage (SPC)** is the practical compromise: the tester lists a specific set of paths to cover, for example "the loop run 0 times, once, and many times".

### 2.3.6 Simple path coverage and prime path coverage (PPC)

- **Simple path coverage**: $$TR$$ = every simple path. That's finite, because simple paths can't go round a loop twice. But there are a lot of them, and most are pieces of longer ones.
- **Prime path coverage**: keep only the maximal simple paths, the **prime paths**.

> **PPC**: $$TR$$ is the set of all prime paths of $$G$$. A test set satisfies PPC iff every prime path is toured by some test path.
{: .definition}

> A prime path is a simple path that you can't make any longer, at either end, without repeating a node. Every loop shows up as a prime path that starts and ends at the same node, like $$[2, 3, 2]$$. That's how PPC forces loops to be tested.
{: .intuition}

> It's **simple** path coverage, not *single* path coverage.
{: .quiz-trap}

> A straight chain $$1 \to 2 \to 3 \to 4$$ has exactly **one** prime path, $$[1, 2, 3, 4]$$. Every other simple path, like $$[2, 3]$$ or $$[1, 2, 3]$$, sits inside it.
{: .worked}

### 2.3.7 Best-effort tours: sidetrips and detours

Sometimes a prime path $$q$$ is **infeasible**: no input drives the program exactly along it. Instead of giving up, you relax the rule:
- **PPC with sidetrips**: a test path may tour $$q$$ with sidetrips (it leaves and comes back to the same node).
- **PPC with detours**: a test path may tour $$q$$ with detours (it rejoins at the next node).

Use direct tours when you can. Fall back to sidetrips, and then to detours, only for the requirements you couldn't cover directly.

### 2.3.8 Round-trip coverage

> - A **round trip** is a prime path that starts and ends at the same node (a cycle).
> - **Simple Round Trip Coverage (SRTC)**: for each reachable node that starts and ends some round trip, $$TR$$ contains **at least one** round trip for that node.
> - **Complete Round Trip Coverage (CRTC)**: $$TR$$ contains **every** round trip for each such node.
{: .definition}

### 2.3.9 Subsumption hierarchy

**$$C_1$$ subsumes $$C_2$$** means: every test set that satisfies $$C_1$$ automatically satisfies $$C_2$$. So $$C_1$$ is at least as strong. According to the ebook, this is the most-quizzed diagram in the course.

<script type="application/json" class="graph-demo">
{"title": "Subsumption: an arrow A to B means A subsumes B",
 "box": true,
 "nodes": {"CPC": [60, 40], "PPC": [60, 120], "EPC": [60, 200], "EC": [60, 280], "NC": [60, 360],
           "CRTC": [200, 200], "SRTC": [200, 280], "ADUP": [340, 200], "AU": [340, 280], "AD": [340, 360]},
 "edges": [["CPC","PPC"], ["PPC","EPC"], ["EPC","EC"], ["EC","NC"], ["PPC","CRTC"], ["CRTC","SRTC"],
           ["PPC","ADUP"], ["ADUP","AU"], ["AU","AD"], ["AU","EC", -60]],
 "steps": [
  {"path": ["CPC","PPC","EPC","EC","NC"], "text": "The main spine: <b>CPC, then PPC, then EPC, then EC, then NC</b>. Each is at least as strong as everything below it."},
  {"path": ["PPC","CRTC","SRTC"], "edges": [["CPC","PPC"]], "text": "Round trips are prime paths that happen to be cycles, so covering all prime paths covers all round trips: <b>PPC subsumes CRTC</b>, and <b>CRTC subsumes SRTC</b> (every round trip vs at least one per node)."},
  {"path": ["PPC","ADUP","AU","AD"], "text": "Data flow (section 2.5): <b>All-du-Paths subsumes All-Uses, which subsumes All-Defs</b>. PPC subsumes All-du-Paths because every du-path is simple, so it sits inside some prime path."},
  {"edges": [["AU","EC"]], "text": "Cross-link from the ebook and PYQs: <b>All-Uses subsumes Edge Coverage</b>. The ebook's PYQ answers use this. It holds when every decision has a p-use on each of its branches."},
  {"edges": [["CPC","PPC"],["PPC","EPC"],["EPC","EC"],["EC","NC"],["PPC","CRTC"],["CRTC","SRTC"],["PPC","ADUP"],["ADUP","AU"],["AU","AD"],["AU","EC"]], "text": "The full picture. Subsumption only goes <b>one way</b>: a weaker criterion never subsumes a stronger one."}
 ]}
</script>

> Weakest to strongest: **NC ≤ EC ≤ EPC ≤ PPC ≤ CPC**.
{: .remember}

> "**N**ot **E**very **E**xam **P**aper **C**overs everything": NC, EC, EPC, PPC, CPC.
{: .memory-trick}

> - "Edge-pair coverage subsumes prime path coverage": **false**. It's the other way round.
> - "EC subsumes EPC": **false**. EC can be satisfied without testing every *pair* of edges, for example a loop run once but never twice in a row.
> - "NC subsumes EC": **false**. See the if-without-else example above.
> - "PPC subsumes All-du-paths": **true**.
{: .quiz-trap}

> If your Week 2 slides draw the round-trip criteria hanging off CPC instead of PPC, follow the slides in the exam. PPC subsumes CRTC follows from the definitions (a round trip *is* a prime path), but check it against the lecture figure.
{: .check}

## 2.4 Algorithms for Structural Graph Coverage

### 2.4.1 Computing prime paths: the enumeration algorithm

1. Start with every single node: each one is a simple path of length 0.
2. **Extend** each path by one edge at its end, but only if the new node is not already in the path, **or** it equals the first node (that closes a cycle).
3. Mark a path **`!`** if it can't be extended any more (dead end or would repeat a node), and **`*`** if it is a cycle (first node equals last). Stop extending those.
4. When nothing can be extended, the prime paths are the candidates that are **not a sub-path of another candidate**.

<script type="application/json" class="graph-demo">
{"title": "Prime paths of 1 to 2, 2 to 3, 3 to 2, 2 to 4 (a while-loop CFG)",
 "nodes": {"1": [40, 60], "2": [160, 60], "3": [160, 180], "4": [290, 60]},
 "edges": [["1","2"], ["2","3"], ["3","2"], ["2","4"]],
 "initial": ["1"], "final": ["4"],
 "steps": [
  {"text": "This is the CFG of <code>i = 0; while (i &lt; n) i++;</code> Node 1 is i = 0, node 2 is the loop test, node 3 is i++, node 4 is after the loop. Now let's find all prime paths."},
  {"text": "<b>Length 0:</b> [1], [2], [3], [4]! (4 has no outgoing edge, so mark it !)"},
  {"text": "<b>Length 1:</b> [1,2], [2,3], [2,4]!, [3,2]"},
  {"text": "<b>Length 2:</b> [1,2,3]!, [1,2,4]!, [2,3,2]*, [3,2,3]*, [3,2,4]!<br>[1,2,3] gets ! because the only way on is back to 2, which would repeat 2 in the middle. [2,3,2] and [3,2,3] are cycles (*)."},
  {"text": "<b>Length 3:</b> nothing left to extend. Now throw away anything that sits inside a longer candidate: [2,4] is inside [1,2,4], [4] is inside many, and so on. <b>5 prime paths remain.</b>"},
  {"path": ["1","2","3"], "text": "Prime path 1 of 5: <b>[1, 2, 3]</b>, entering the loop."},
  {"path": ["1","2","4"], "text": "Prime path 2 of 5: <b>[1, 2, 4]</b>, skipping the loop entirely (n = 0)."},
  {"path": ["2","3","2"], "text": "Prime path 3 of 5: <b>[2, 3, 2]</b>, one loop cycle starting at 2."},
  {"path": ["3","2","3"], "text": "Prime path 4 of 5: <b>[3, 2, 3]</b>, a loop cycle starting at 3. This is a <i>different</i> prime path from [2, 3, 2]: it means 'the body runs twice in a row'."},
  {"path": ["3","2","4"], "text": "Prime path 5 of 5: <b>[3, 2, 4]</b>, leaving the loop after the body ran."},
  {"path": ["1","2","3","2","3","2","4"], "text": "Test path <b>[1, 2, 3, 2, 3, 2, 4]</b> (n = 2) tours [1,2,3], [2,3,2], [3,2,3] and [3,2,4]: four out of five."},
  {"path": ["1","2","4"], "text": "Add test path <b>[1, 2, 4]</b> (n = 0). <b>Two test paths cover all 5 prime paths.</b> Loop rule of thumb: test it 0 times and at least twice."}
 ]}
</script>

> The ebook works this same graph and lists $$[1, 2, 3, 2]$$ as a prime path. It isn't even a simple path: node 2 repeats in the middle (the ebook says so itself one line earlier). The correct prime paths are
> $$[1,2,3],\ [1,2,4],\ [2,3,2],\ [3,2,3],\ [3,2,4]$$: **5** of them.
{: .check}

> Quick count check: in a graph with a loop, **each cycle gives one prime path per node on the cycle**. The cycle 2 to 3 to 2 has 2 nodes, so it gives 2 prime paths: $$[2,3,2]$$ and $$[3,2,3]$$.
{: .exam-tip}

### 2.4.2 Computing a minimum test set

Finding the fewest test paths that tour every prime path is NP-hard in general, so in practice you use a greedy method:
1. Sort the prime paths, longest first.
2. Take the longest uncovered one. Extend it **backwards** to an initial node and **forwards** to a final node. That's a test path.
3. Cross off every prime path this test path tours.
4. Repeat until everything is crossed off.

### 2.4.3 Test-case generation: algorithm outline

```
INPUT:  graph G with initial nodes N0, final nodes Nf
OUTPUT: a set T of test paths satisfying criterion C
1. compute TR(C, G), the test requirements
2. while some tr in TR is not toured yet:
     pick tr
     extend tr backward to a node in N0
     extend tr forward to a node in Nf
     add the resulting path p to T
     mark every tr' toured by p as covered
3. return T
```

Then, for each test path, work out **what input** drives the program along it. That's the step that turns a test path into a test case.

### 2.4.4 Determining coverage

$$\text{coverage}(T, C) = \dfrac{\text{number of requirements in } TR(C) \text{ toured by some path in } T}{|TR(C)|}$$

> A common PYQ: "Given these test paths, what node / edge / edge-pair coverage do they achieve?" List the TRs, tick the ones toured, and divide.
{: .exam-tip}

> Diamond graph from 2.3.2, test set $$\{[1, 2, 4]\}$$: NC = 3/4 = 75%, EC = 2/4 = 50%, EPC = 1/2 = 50% (it tours the edge-pair $$[1,2,4]$$, not $$[1,3,4]$$).
{: .worked}

### 2.4.5 Worked example: a loop CFG

Same graph as the prime-path diagram above: `i = 0; while (i < n) i++;`

| Criterion | Test requirements | Test paths needed |
|---|---|---|
| NC | {1, 2, 3, 4} | **1**: [1,2,3,2,4] (n = 1) |
| EC | {(1,2), (2,3), (3,2), (2,4)} | **1**: [1,2,3,2,4] (n = 1) |
| EPC | [1,2,3], [1,2,4], [2,3,2], [3,2,3], [3,2,4] | **2**: [1,2,4] (n = 0) and [1,2,3,2,3,2,4] (n = 2) |
| PPC | the same five paths | **2**: the same two |

> The ebook says EPC needs **three** test paths here: [1,2,4], [1,2,3,2,4] and [1,2,3,2,3,2,4]. Three works, but it isn't the minimum. [1,2,3,2,3,2,4] already tours [1,2,3], [2,3,2], [3,2,3] and [3,2,4], so **two** are enough. It also says $$[2,3,2]$$ "may be merged into" $$[3,2,3]$$. It can't: they are separate prime paths.
{: .check}

> In this graph the edge-pairs and the prime paths happen to be the same five paths, so EPC and PPC need the same tests. That's a coincidence of this small graph. In general PPC needs more.
{: .remember}

## 2.5 Data Flow Coverage Criteria

Your notes put data flow in Week 2. The ebook puts it at the start of Week 3 (section 3.2). It's here so that it matches your notes.

### Why data flow on top of control flow?

Control-flow coverage asks *which statements and branches ran*. But many bugs are about **values**: a variable set and never read, set twice with no read in between, or read before it was set. Data-flow testing checks that each value actually travels from where it is **written** to where it is **read**.

> Think of each variable as cargo. Where it's loaded onto the truck is a **def**. Where it's unloaded is a **use**. Data-flow coverage makes your tests drive every route from a loading point to an unloading point.
{: .intuition}

### Defs and uses

> - **def** of $$v$$: a place where $$v$$ is **written**, for example an assignment, a method parameter (defined at the entry node), or an input read.
> - **use** of $$v$$: a place where $$v$$ is **read**.
>   - **c-use** (computation use): read to compute something, like the right-hand side of `=`. Lives on a **node**.
>   - **p-use** (predicate use): read in a decision, like `if (y > 0)`. Lives on the **edges** leaving that decision.
{: .definition}

### Def-clear paths and du-paths

> - A path is **def-clear** for $$v$$ if $$v$$ is **not redefined** at any node *strictly inside* the path. The first and last nodes don't count.
> - A **du-path** for $$v$$ is a **simple** path from a def of $$v$$ to a use of $$v$$ that is def-clear for $$v$$.
> - $$du(n_i, n_j, v)$$: all du-paths for $$v$$ from the def at $$n_i$$ to the use at $$n_j$$ (a **def-pair set**).
> - $$du(n_i, v)$$: all du-paths for $$v$$ starting at the def at $$n_i$$, to any use (a **def-path set**).
{: .definition}

### The three criteria

> - **All-Defs (ADC)**: every def reaches **at least one** use. For each def-path set, tour at least one du-path.
> - **All-Uses (AUC)**: every def reaches **every** use it can reach. For each def-pair set, tour at least one du-path.
> - **All-du-Paths (ADUPC)**: every def reaches every use **by every** simple def-clear route. Tour every du-path.
{: .definition}

> Defs: **one** use each. Uses: **every** use. du-Paths: every use, by **every route**.
{: .memory-trick}

<script type="application/json" class="graph-demo">
{"title": "du-paths for y in a tiny method",
 "nodes": {"1": [40, 60], "2": [160, 60], "3": [240, 170], "4": [320, 60]},
 "edges": [["1","2"], ["2","3"], ["2","4"], ["3","4"]],
 "initial": ["1"], "final": ["4"],
 "labels": {"1": "def y", "2": "p-use y", "3": "def, use y", "4": "use y"},
 "labelPos": {"2": "above"},
 "steps": [
  {"text": "<code>int f(int x) { int y = x + 1; if (y &gt; 0) y = y * 2; return y; }</code><br>Node 1 is y = x + 1 (def of y). Node 2 is if (y &gt; 0), a p-use of y on edges (2,3) and (2,4). Node 3 is y = y * 2 (a use, then a new def). Node 4 is return y (a use)."},
  {"path": ["1","2","3"], "text": "<b>[1, 2, 3]</b>: from the def at 1 to the p-use on edge (2, 3) and the use at 3. The only inside node is 2, which doesn't redefine y, so the path is def-clear. It's a du-path."},
  {"path": ["1","2","4"], "text": "<b>[1, 2, 4]</b>: from the def at 1 to the p-use on (2, 4) and the use at 4. Def-clear. It's a du-path."},
  {"alt": ["1","2","3","4"], "cur": "3", "text": "<b>[1, 2, 3, 4]</b> is <b>not</b> a du-path from the def at 1 to the use at 4: y is <b>redefined at 3</b>, inside the path, so it's not def-clear. The value used at 4 on this route comes from node 3, not node 1."},
  {"path": ["3","4"], "text": "<b>[3, 4]</b>: from the def at 3 to the use at 4. It's a du-path."},
  {"path": ["1","2","3","4"], "text": "<b>ADC</b> needs one du-path per def, for example [1,2,3] for def 1 and [3,4] for def 3. One test, x = 5, follows [1,2,3,4] and covers both."},
  {"path": ["1","2","4"], "text": "<b>AUC</b> also needs def 1 to reach the use at 4 and the p-use on (2, 4): add x = -5, which follows [1,2,4]. <b>ADUPC</b> is the same here, because each def-use pair has only one du-path. With loops or more branches, ADUPC needs more."}
 ]}
</script>

### Subsumption among data-flow criteria

- **All-du-Paths ≥ All-Uses ≥ All-Defs.**
- **PPC ≥ All-du-Paths**, because every du-path is simple, so it lies inside some prime path.
- **All-Uses ≥ Edge Coverage**, the ebook's cross-link. It relies on every branch having a p-use.

> The ebook's Week 3 summary says "ADUPC subsumes PPC". That's backwards. Its own subsumption chapter (Ch. 12) correctly says **PPC subsumes All-du-Paths**.
{: .check}

> "All-Defs subsumes Edge Coverage" is **false**. All-Defs can skip edges that don't carry a def-to-use route the criterion needs.
{: .quiz-trap}

> - A du-path must be **simple**. Otherwise you could go round a loop forever and there would be infinitely many.
> - p-uses are on **edges**, c-uses are on **nodes**, defs are on **nodes**.
> - A method's parameters are defs at the **entry node**.
> - Writing `a[i] = 5` counts as a def of the **whole array** `a`.
{: .remember}

## 2.6 Week 2 Quick Revision

> - **Graph**: $$G = (V, E)$$, $$E \subseteq V \times V$$. Testing uses directed graphs, plus initial nodes $$N_0$$ and final nodes $$N_f$$.
> - **Path length** = number of edges. A **test path** goes from $$N_0$$ to $$N_f$$.
> - **Syntactic** reachability means the path exists in the graph. **Semantic** reachability means some input actually drives it. An infeasible path is syntactic but not semantic.
> - **Tour**: direct. **Sidetrip**: comes back to the same node (all edges of q used). **Detour**: rejoins at the next node (all nodes of q used).
> - **BFS** uses a queue and gives shortest paths. **DFS** uses a stack and gives d/f times, topological sort, cycles and SCCs. Both are $$O(V+E)$$ with lists and $$O(V^2)$$ with a matrix.
> - **DFS edges**: white means tree, gray means back (a cycle), black and discovered later means forward, black and discovered earlier means cross.
> - **Strongly connected**: paths both ways, following arrows. **Weakly**: connected once arrows are ignored.
> - **SCC algorithm**: DFS(G) for finish times, reverse the edges, DFS(G<sup>T</sup>) in decreasing f. Each tree is one SCC.
> - **Simple path**: no repeats except first = last. **Prime path**: a simple path that can't be extended.
> - **Criteria**: NC ≤ EC ≤ EPC ≤ PPC ≤ CPC. PPC ≥ CRTC ≥ SRTC. PPC ≥ ADUP ≥ AU ≥ AD.
{: .remember}

### Most important quiz points for Week 2

1. In a directed graph, the edge $$(u, v)$$ is not the same as $$(v, u)$$.
2. A simple path may have first node = last node. That's how cycles count as simple paths.
3. PPC subsumes EPC, EC and NC. CPC subsumes everything but is usually infinite.
4. EC is defined as "paths of length up to 1" so that it subsumes NC.
5. Sidetrips and detours are used only when the prime path itself is infeasible.
6. Each cycle of $$k$$ nodes gives $$k$$ prime paths, one starting at each node.
7. A back edge in DFS means there is a cycle.
8. SCC: second DFS on the **reversed** graph, in **decreasing finish time**.

### How Week 2 is asked

From the ebook's seven Quiz 1 papers. These are patterns from a third-party summary, not the original papers.

| Pattern | What to do |
|---|---|
| "Which sub-path of P is a detour but not a sidetrip?" | Find where P leaves q. Same node means sidetrip. Next node of q, with an edge of q skipped, means detour. |
| "How many prime paths does this CFG have?" | Use the enumeration in 2.4.1. Remember each cycle gives one prime path per node on it. |
| "Minimum test paths for NC / EC / EPC / PPC" | List the TRs, then merge them into as few test paths from $$N_0$$ to $$N_f$$ as possible. |
| "Which test set satisfies PPC?" | Check every prime path is toured by some option path. Wrong options usually miss one. |
| "Which subsumption statements are true?" | Use the diagram in 2.3.9. Arrows only point downwards. |
| "Coverage % achieved by these test paths" | Count the TRs toured and divide by the total. |

## Self-check

<details><summary>1. Is [1, 2, 3, 1] a simple path? Is [1, 2, 1, 3]?</summary>[1, 2, 3, 1] is simple: the only repeat is first = last. [1, 2, 1, 3] is not, because node 1 repeats in the middle.</details>

<details><summary>2. Prime path q = [1, 2, 4], test path [1, 2, 3, 2, 4]. Direct tour, sidetrip or detour?</summary>Sidetrip. It leaves q at 2, visits 3, and returns to the same node 2, then takes (2, 4). Every edge of q is used, in order.</details>

<details><summary>3. Same q = [1, 2, 4], test path [1, 2, 3, 4]?</summary>Detour. It leaves at 2 and rejoins q at 4 without using edge (2, 4). All nodes of q appear in order, but not all edges.</details>

<details><summary>4. In DFS you explore edge (u, v) and v is gray. What type of edge is it, and what does it tell you about the graph?</summary>A back edge: v is an ancestor of u that is still on the stack. The graph contains a cycle.</details>

<details><summary>5. Edges 1→2, 2→1, 2→3. Is the graph strongly connected? Weakly? What are its SCCs?</summary>Not strongly connected: nothing leads back from 3. It is weakly connected, since ignoring arrows everything is joined. SCCs: {1, 2} and {3}.</details>

<details><summary>6. In the SCC algorithm, why do we run the second DFS on G<sup>T</sup> and not on G again?</summary>In G<sup>T</sup> the edges between components are reversed. Starting from the node with the highest finish time (in a source component of G), DFS on G<sup>T</sup> can't leave that component, so each DFS tree is exactly one SCC. On G it would leak into the components downstream.</details>

<details><summary>7. Graph 1→2, 2→3, 1→3. Test set {[1, 2, 3]}. What NC and EC does it achieve?</summary>NC = 3/3 = 100%. EC = 2/3 ≈ 67%, because edge (1, 3) is missed. This shows NC does not subsume EC.</details>

<details><summary>8. How many prime paths does the cycle graph 1→2, 2→3, 3→1 have? List them.</summary>Three, one per node on the cycle: [1, 2, 3, 1], [2, 3, 1, 2] and [3, 1, 2, 3].</details>

<details><summary>9. True or false: "PPC subsumes All-du-paths" and "Edge-pair coverage subsumes prime path coverage".</summary>The first is true: every du-path is simple, so it lies inside a prime path. The second is false: PPC is stronger than EPC.</details>

<details><summary>10. For y = x + 1 (node 1), if (y > 0) (node 2), y = y * 2 (node 3), return y (node 4): why is [1, 2, 3, 4] not a du-path from the def at 1 to the use at 4?</summary>y is redefined at node 3, inside the path, so the path is not def-clear for y.</details>
