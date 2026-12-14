---
layout: page
title: "Software Testing - Week 2"
subject: software-testing
week: 2
status: draft
---

# Software Testing - Week 2: Graphs, Graph Algorithms and Coverage Criteria

Sources: the five Week 2 lectures (Basics of Graphs; Elementary Graph Algorithms 1 and 2; Structural Graph Coverage Criteria; Algorithms: Structural Graph Coverage), the ebook's Chapter 2 (and 3.2 for data flow), your Week 2 Excalidraw notes, and the ebook's PYQ chapters. Where the slides and the ebook disagree, these notes follow the slides and say so in an orange **Ebook vs slides** box.

Every diagram with **Prev / Next** buttons is a step-through. Click Next and watch the path being drawn.

**Contents:** [2.1 Graphs](#21-basics-of-graphs) · [2.2 Graph algorithms](#22-fundamental-graph-algorithms) · [2.3 Coverage criteria](#23-structural-graph-coverage-criteria) · [2.4 Coverage algorithms](#24-algorithms-for-structural-graph-coverage) · [2.5 Data flow](#25-data-flow-coverage-criteria) · [Quick revision](#26-week-2-quick-revision) · [Self-check](#self-check)

## 2.1 Basics of Graphs

### 2.1.1 Why graphs in software testing?

> Picture a road map. Junctions are dots, roads are lines. To check every road was built, you drive a tour that uses every road at least once. To check every junction, you visit every junction once. To check every turn, you drive every two-road combination.
{: .intuition}

> Graph-based testing is: we model the program (or design, or specification) as a graph and then design test cases that traverse it according to a chosen coverage criterion.
{: .my-notes}

The slides list the software artifacts that give graphs: **control flow graphs, data flow graphs, call graphs, finite state machines and statecharts, use case diagrams, activity diagrams**. Most of them carry **labels** on nodes or edges (statements, conditions, variables), and tests are meant to *cover* the graph in some way.

- **Control flow graph (CFG)** of a method: nodes are blocks of statements, edges are possible jumps.
- **Call graph**: nodes are methods, edges are "calls".
- **Class diagram**: nodes are classes, edges are inheritance or association.
- **Finite state machine (FSM)**: nodes are states, edges are transitions.
- **Use-case / activity diagram**: nodes are activities, edges are flows.

> The lectures' two CFG examples:
> - `if (x<y) { y:=0; x:=x+1; } else { x:=y+1; } z:=x+1;` gives a **diamond**: the decision node splits into the `x<y` branch (`y:=0; x:=x+1`) and the `x>=y` branch (`x:=y+1`), and both join at `z:=x+1`.
> - The same code **without the else** gives a **triangle**: the `x>=y` edge goes straight from the decision to `z:=x+1`.
{: .worked}

### 2.1.2 The Königsberg bridge problem

In 1736 Leonhard Euler asked: can you walk through Königsberg crossing each of its 7 bridges exactly once? He proved you can't, and graph theory started there. Graphs are now used in computer science, data science, sociology, economics, chemistry and biology. In this course, graphs are **models of software artifacts used to design test cases**.

### 2.1.3 Formal definition of a graph

> A graph is a tuple $$G = (V, E)$$ where
> - $$V$$ is a set of **nodes / vertices**.
> - $$E \subseteq (V \times V)$$ is a set of **edges**.
{: .definition}

### 2.1.4 Directed vs undirected graphs

- **Undirected**: edges have no arrow. The edge between $$u$$ and $$v$$ is the unordered pair $$\{u, v\}$$.
- **Directed (digraph)**: edges have arrows. $$(u, v)$$ is an ordered pair, and $$(v, u)$$ may not exist.
- The slides' way of saying undirected: whenever $$(u, v) \in E$$ then $$(v, u) \in E$$, and vice versa.
- Graphs can be **finite or infinite** (a finite or infinite number of vertices). The course uses **finite** graphs throughout.

> In software testing we almost always use **directed** graphs. A **control flow graph**, for example, has a clear "from" and "to".
{: .my-notes}

### 2.1.5 Self-loops, degree, in-degree, out-degree

- A **self-loop** is an edge from a node to itself.
- **Degree**: the number of edges connected to a vertex. Those edges are said to be **incident** on the vertex.
- **In-degree** (directed): edges coming in. **Out-degree**: edges going out.

> A node $$r$$ with edges from $$p$$, from $$q$$ and a self-loop: in-degree$$(r) = 3$$, out-degree$$(r) = 1$$ (the self-loop counts both ways).
{: .worked}

### 2.1.6 Initial and final nodes

> - $$N_0 \subseteq V$$: **initial nodes**, where execution can start. A method's CFG has exactly one. Design graphs may have several.
> - $$N_f \subseteq V$$: **final nodes**, where execution can end.
> - A graph is testable only if both $$N_0$$ and $$N_f$$ are non-empty.
{: .definition}

The slides: *typically there is only one initial vertex, but there could be several final vertices.* The initial vertex is where a computation (a piece of code) begins, and it ends in one of the final vertices.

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

> The slides' example, on an undirected graph: $$u, w, x, u, v$$ is a path (a path may repeat nodes; only a *simple* path can't). $$w, x, u$$ is a sub-path of it, of length 2.
{: .worked}

### 2.1.8 Test paths, reachability, syntactic vs semantic

> - A vertex $$v$$ is **reachable** if there is a path from one of the initial vertices to $$v$$.
> - An edge $$(u, v)$$ is **reachable** if there is a path from an initial vertex to $$u$$ and then on to $$v$$ through that edge.
> - A sub-graph is **reachable** if one of its vertices is reachable from an initial vertex.
> - A **test path** is a path that starts in an initial vertex and ends in a final vertex. Test paths represent executions of test cases.
> - **Feasible** test paths can be executed by some test case. **Infeasible** ones can't be executed by any test case.
> - A path is **syntactically reachable** if it simply exists in the graph. It is **semantically reachable** if some real input actually drives the program along it.
{: .definition}

**DFS and BFS** are the standard algorithms for reachability. Most special reachability questions (for graphs with labels on nodes or edges) are solved by modifying them.

> The slides stress that the reachability defined above is **purely syntactic**. A vertex is *really* reachable only if some test case's path gets there. **Infeasible test paths correspond to unreachable vertices, edges or sub-graphs.**
{: .remember}

**Visiting and touring** (slides):
- A test path $$p$$ **visits** a vertex $$v$$ if $$v$$ occurs in $$p$$. It **visits** an edge $$e$$ if $$e$$ occurs in $$p$$.
- A test path $$p$$ **tours** a path $$q$$ if $$q$$ is a sub-path of $$p$$. Every single vertex or edge is a sub-path, so a test path also *tours* its vertices and edges.
- Example: $$u, w, x, u, v$$ visits $$u, w, x, v$$ and the edges $$(u,w), (w,x), (x,u), (u,v)$$. It also tours the path $$w, x, u$$.

**Tests and test paths**: the test path executed by test case $$t$$ is written $$path(t)$$. For a set of tests $$T$$ it's $$path(T)$$. **Several different test cases can execute the same test path.**

> Slide example: node $$u$$ branches three ways, $$a<b$$ to $$v$$, $$a=b$$ to $$w$$, $$a>b$$ to $$x$$; then $$v \to w \to x$$.
> - $$(a=0, b=1)$$: test path $$u, v, w, x$$
> - $$(a=1, b=1)$$: test path $$u, w, x$$
> - $$(a=3, b=1)$$: test path $$u, x$$
>
> Together these three tests satisfy **branch coverage at node $$u$$**: every branch out of $$u$$ is taken.
{: .worked}

> A path may exist on paper (syntactic) but be unreachable in reality (semantic) because the predicates on its edges contradict each other. Example: a path that needs both `x > 0` and `x < 0` at the same time. *Infeasibility* is the technical term.
{: .intuition}

### 2.1.9 Tours, sidetrips and detours

> - **Tour**: a test path $$p$$ tours sub-path $$q$$ if $$q$$ is a sub-path of $$p$$.
> - **Tour with sidetrips**: $$p$$ tours $$q$$ with sidetrips iff **every edge** in $$q$$ is also in $$p$$ in the same order. The tour can include a sidetrip, as long as it comes back to **the same node**.
> - **Tour with detours**: $$p$$ tours $$q$$ with detours iff **every node** in $$q$$ is also in $$p$$ in the same order. The tour can include a detour from node $$n$$, as long as it comes back to the prime path at a **successor of $$n$$**.
{: .definition}

> **Sidetrip = round trip.** You leave node $$n$$, wander around, and come back to $$n$$.
>
> **Detour = short-cut.** You leave node $$n$$, wander around, and re-enter $$q$$ at the node after $$n$$, skipping one edge of $$q$$.
{: .remember}

> Sidetrip comes back to the **S**ame node. Detour comes back at a **D**ifferent node, the next one.
{: .memory-trick}

<script type="application/json" class="graph-demo">
{"title": "The lecture's example: touring the prime path [1, 2, 3, 4, 5]",
 "nodes": {"1": [40, 50], "2": [130, 50], "3": [220, 50], "4": [310, 50], "5": [400, 50], "6": [265, 150]},
 "edges": [["1","2"], ["2","3"], ["3","4"], ["4","5"], ["3","6"], ["6","3"], ["6","4"]],
 "initial": ["1"], "final": ["5"],
 "steps": [
  {"alt": ["1","2","3","4","5"], "text": "The prime path we want to tour, <b>q = [1, 2, 3, 4, 5]</b>, is dashed orange."},
  {"alt": ["1","2","3","4","5"], "path": ["1","2","3","4","5"], "text": "Test path <b>[1, 2, 3, 4, 5]</b> is q itself: a tour <b>without side trips or detours</b>."},
  {"alt": ["1","2","3","4","5"], "path": ["1","2","3","6","3","4","5"], "text": "Test path <b>[1, 2, 3, 6, 3, 4, 5]</b>: at 3 it leaves q, goes to 6, and comes back to the <b>same node 3</b>, then carries on with (3, 4). A tour <b>with a side trip</b>: every <i>edge</i> of q is used, in order."},
  {"alt": ["1","2","3","4","5"], "path": ["1","2","3","6","4","5"], "text": "Test path <b>[1, 2, 3, 6, 4, 5]</b>: it leaves q at 3 and rejoins at <b>4, the successor of 3</b>. Edge (3, 4) is never used. A tour <b>with a detour</b>: every <i>node</i> of q appears in order, but not every edge."},
  {"alt": ["1","2","3","4","5"], "text": "Every side trip tour is also a detour tour (all of q's edges used means all of its nodes are too). The reverse is false. Strictest to loosest: <b>tour, then tour with side trips, then tour with detours</b>."}
 ]}
</script>

> The ebook says a detour returns to "some later node $$n_j$$ (skipping the intermediate sub-path)". The lecture's definition (slide 17) is stricter: every **node** of $$q$$ must still appear in order, so the detour rejoins at the **successor** of the node it left from. Use the slide definition.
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
| Best for | dense graphs ($$E$$ close to $$V^2$$) | sparse graphs ($$E$$ much less than $$V^2$$) |

From the slides:
- **Adjacency list**: an array `Adj` of $$\lvert V \rvert$$ lists. `Adj[u]` holds every $$v$$ with an edge $$(u, v)$$. The lists' lengths add up to $$\lvert E \rvert$$ for a directed graph and **$$2\lvert E \rvert$$ for an undirected graph** (each edge is stored at both ends). Memory is $$\Theta(V + E)$$ either way.
- **Adjacency matrix**: $$a_{ij} = 1$$ if $$(i, j) \in E$$, else 0. Memory is $$\Theta(V^2)$$. The matrix of an undirected graph is **its own transpose** (it's symmetric).
- Both work for directed and undirected graphs.
- In testing, traversal algorithms on these graphs are used to **generate test paths** for the coverage criteria.

### 2.2.2 Breadth-first search (BFS)

Given a graph and a source vertex $$s$$, BFS
- discovers every vertex reachable from $$s$$,
- computes the **distance** (smallest number of edges) from $$s$$ to each reachable vertex, and
- produces a **breadth-first tree** rooted at $$s$$. The path in that tree from $$s$$ to any vertex is a **shortest path**.

It explores level by level: every node at distance $$k$$ is discovered before any node at distance $$k + 1$$.

The lecture's version (from CLRS):

```
BFS(G)
1  for each vertex u in G.V - {s}
2      u.color = WHITE, u.d = ∞, u.π = NIL
3  s.color = BLUE, s.d = 0, s.π = NIL
4  Q = ∅
5  ENQUEUE(Q, s)
6  while Q ≠ ∅
7      u = DEQUEUE(Q)
8      for each v in G.Adj[u]
9          if v.color == WHITE
10             v.color = BLUE
11             v.d = u.d + 1
12             v.π = u
13             ENQUEUE(Q, v)
14     u.color = BLACK
```

**BFS colours** (the slides use blue, not gray):
- **White**: not discovered yet, not in the queue.
- **Blue**: discovered but not fully explored. It is in the queue.
- **Black**: fully explored and out of the queue.

`v.d` is the distance found, and `v.π` is the vertex it was discovered from (its parent in the BFS tree).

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

**Why BFS is correct** (slides):
- The **shortest-path distance** $$\delta(s, v)$$ is the fewest edges on any path from $$s$$ to $$v$$, or $$\infty$$ if there's no path.
- For any edge $$(u, v)$$: $$\delta(s, v) \le \delta(s, u) + 1$$.
- The queue always holds vertices in non-decreasing order of `d`, and the last one's `d` is at most the first one's `d` plus 1.
- **Theorem**: BFS discovers every vertex reachable from $$s$$, and when it ends, $$v.d = \delta(s, v)$$ for every $$v$$. A shortest path to $$v$$ is a shortest path to $$v.\pi$$ followed by the edge $$(v.\pi, v)$$.
- The **breadth-first tree** is the predecessor sub-graph $$G_\pi$$: the vertices with a parent (plus $$s$$), and the edges $$(v.\pi, v)$$. Its edges are called **tree edges**.
- **Running time**: initialisation is $$O(V)$$, and each adjacency list is scanned at most once, which is $$\Theta(E)$$ in total. So BFS is $$O(V + E)$$.

### 2.2.3 Depth-first search (DFS)

DFS explores edges out of the **most recently discovered** vertex that still has unexplored edges. When all of a vertex's edges are explored, it **backtracks** to the vertex it came from. When everything reachable from the source is discovered, and some vertices are still undiscovered, DFS **picks one of them as a new source** and repeats. So DFS produces a **depth-first forest** (several trees), not just one tree. Its edges $$(v.\pi, v)$$ are the **tree edges**.

**Colours and timestamps** (slides):
- **White** before it is discovered.
- **Gray** from discovery (`v.d`) until it's finished. It is still on the stack.
- **Black** once its adjacency list has been fully examined (`v.f`).
- For every vertex, $$v.d < v.f$$, and both are integers between 1 and $$2\lvert V \rvert$$ (each vertex uses two ticks of the clock).

```
DFS(G)
1  for each vertex u in G.V
2      u.color = WHITE
3      u.π = NIL
4  time = 0
5  for each vertex u in G.V
6      if u.color == WHITE
7          DFS-VISIT(G, u)

DFS-VISIT(G, u)
1   time = time + 1
2   u.d = time
3   u.color = GRAY
4   for each v in G.Adj[u]
5       if v.color == WHITE
6           v.π = u
7           DFS-VISIT(G, v)
8   u.color = BLACK
9   time = time + 1
10  u.f = time
```

**Running time**: the loops in DFS take $$\Theta(V)$$. DFS-VISIT is called exactly once per vertex, and its loop runs $$\lvert Adj[v] \rvert$$ times, which adds up to $$\Theta(E)$$. Total: $$\Theta(V + E)$$. DFS is the backbone of topological sort, cycle detection and strongly connected components.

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
{"title": "The lecture's DFS example: classifying every edge (labels are d / f)",
 "nodes": {"u": [60, 60], "v": [190, 60], "w": [320, 60], "x": [60, 190], "y": [190, 190], "z": [320, 190]},
 "edges": [["u","v"], ["u","x"], ["x","v"], ["v","y"], ["y","x"], ["w","y"], ["w","z"], ["z","z", 0]],
 "labelPos": {"u": "above", "v": "above", "w": "above", "x": "below", "y": "below", "z": "below"},
 "steps": [
  {"cur": "u", "on": ["u"], "labels": {"u": "1/"}, "text": "The main loop takes vertices in order u, v, w, x, y, z. u is white, so DFS-VISIT(u): discover u at time 1. <b>Stack: [u]</b>"},
  {"cur": "v", "on": ["u","v"], "tags": [["u","v","tree"]], "labels": {"u": "1/", "v": "2/"}, "text": "Edge (u, v): v is white, so it's a <b>tree edge</b>. Discover v at 2."},
  {"cur": "y", "on": ["u","v","y"], "tags": [["u","v","tree"],["v","y","tree"]], "labels": {"u": "1/", "v": "2/", "y": "3/"}, "text": "Edge (v, y): white, so <b>tree</b>. Discover y at 3."},
  {"cur": "x", "on": ["u","v","y","x"], "tags": [["u","v","tree"],["v","y","tree"],["y","x","tree"]], "labels": {"u": "1/", "v": "2/", "y": "3/", "x": "4/"}, "text": "Edge (y, x): white, so <b>tree</b>. Discover x at 4. <b>Stack: [u, v, y, x]</b>"},
  {"cur": "x", "on": ["u","v","y","x"], "tags": [["u","v","tree"],["v","y","tree"],["y","x","tree"],["x","v","back"]], "labels": {"u": "1/", "v": "2/", "y": "3/", "x": "4/"}, "text": "Edge (x, v): v is <b>gray</b>, still on the stack, so it's an ancestor of x. <b>Back edge</b>. That means there's a cycle: v, y, x, v."},
  {"cur": "u", "on": ["u"], "mark": ["x","y","v"], "tags": [["u","v","tree"],["v","y","tree"],["y","x","tree"],["x","v","back"]], "labels": {"u": "1/", "v": "2/7", "y": "3/6", "x": "4/5"}, "text": "x has nothing left: it finishes at 5. Then y finishes at 6 and v at 7, turning black (green here). We're back at u."},
  {"cur": "u", "mark": ["x","y","v","u"], "tags": [["u","v","tree"],["v","y","tree"],["y","x","tree"],["x","v","back"],["u","x","forward"]], "labels": {"u": "1/8", "v": "2/7", "y": "3/6", "x": "4/5"}, "text": "Edge (u, x): x is <b>black</b> and was discovered <i>after</i> u (4 &gt; 1), so x is u's descendant. <b>Forward edge</b>. u is done and finishes at 8."},
  {"cur": "w", "on": ["w"], "mark": ["x","y","v","u"], "tags": [["u","v","tree"],["v","y","tree"],["y","x","tree"],["x","v","back"],["u","x","forward"]], "labels": {"u": "1/8", "v": "2/7", "y": "3/6", "x": "4/5", "w": "9/"}, "text": "The main loop moves on. v is already black, so skip it. <b>w is white</b>: start a <b>new DFS tree</b> from w and discover it at 9."},
  {"cur": "w", "on": ["w"], "mark": ["x","y","v","u"], "tags": [["u","v","tree"],["v","y","tree"],["y","x","tree"],["x","v","back"],["u","x","forward"],["w","y","cross"]], "labels": {"u": "1/8", "v": "2/7", "y": "3/6", "x": "4/5", "w": "9/"}, "text": "Edge (w, y): y is <b>black</b> and was discovered <i>before</i> w (3 &lt; 9). y is in the other tree, neither ancestor nor descendant of w. <b>Cross edge</b>."},
  {"cur": "z", "on": ["w","z"], "mark": ["x","y","v","u"], "tags": [["u","v","tree"],["v","y","tree"],["y","x","tree"],["x","v","back"],["u","x","forward"],["w","y","cross"],["w","z","tree"]], "labels": {"u": "1/8", "v": "2/7", "y": "3/6", "x": "4/5", "w": "9/", "z": "10/"}, "text": "Edge (w, z): white, so <b>tree</b>. Discover z at 10."},
  {"cur": "z", "on": ["w","z"], "mark": ["x","y","v","u"], "tags": [["u","v","tree"],["v","y","tree"],["y","x","tree"],["x","v","back"],["u","x","forward"],["w","y","cross"],["w","z","tree"],["z","z","back"]], "labels": {"u": "1/8", "v": "2/7", "y": "3/6", "x": "4/5", "w": "9/", "z": "10/"}, "text": "Edge (z, z), a <b>self-loop</b>: z is gray (it's itself, still on the stack). Self-loops count as <b>back edges</b>."},
  {"mark": ["x","y","v","u","w","z"], "tags": [["u","v","tree"],["v","y","tree"],["y","x","tree"],["x","v","back"],["u","x","forward"],["w","y","cross"],["w","z","tree"],["z","z","back"]], "labels": {"u": "1/8", "v": "2/7", "y": "3/6", "x": "4/5", "w": "9/12", "z": "10/11"}, "text": "z finishes at 11, w at 12. The result is a <b>forest of two trees</b>: u to v to y to x, and w to z. Written as brackets: (u (v (y (x x) y) v) u) (w (z z) w). Every pair of intervals is either nested or separate, never overlapping. That's the parenthesis theorem."}
 ]}
</script>

> **Gray means back.** If $$v$$ is gray when you reach it, you've found a loop back to someone still on the stack. A directed graph has a cycle **if and only if** DFS finds a back edge.
{: .remember}

> **Theorem (slides):** in a DFS of an **undirected** graph, every edge is either a tree edge or a back edge. Forward and cross edges can't happen.
{: .quiz-trap}

#### The parenthesis and white path theorems

> **Parenthesis theorem.** In any DFS of a (directed or undirected) graph, for any two vertices $$u$$ and $$v$$, exactly one of these holds:
> - the intervals $$[u.d, u.f]$$ and $$[v.d, v.f]$$ are **entirely disjoint**, and neither is a descendant of the other in the depth-first forest;
> - $$[u.d, u.f]$$ lies **entirely inside** $$[v.d, v.f]$$, and $$u$$ is a descendant of $$v$$;
> - $$[v.d, v.f]$$ lies **entirely inside** $$[u.d, u.f]$$, and $$v$$ is a descendant of $$u$$.
>
> **Corollary.** $$v$$ is a proper descendant of $$u$$ iff $$u.d < v.d < v.f < u.f$$.
{: .definition}

> Write "(" when a vertex is discovered and ")" when it finishes. The result is always a properly **nested** bracket string, like `(u (v (y (x x) y) v) u) (w (z z) w)`. Two intervals never *partly* overlap.
{: .intuition}

> The corollary on the slide reads "$$u.d < v.d < u.f < v.f$$". That's a typo: it would mean the intervals partly overlap, which the theorem says never happens. The correct order, as in CLRS, is **$$u.d < v.d < v.f < u.f$$**: the descendant's whole interval sits inside the ancestor's.
{: .check}

> **White path theorem.** In a depth-first forest of a (directed or undirected) graph, $$v$$ is a descendant of $$u$$ **iff**, at the time $$u.d$$ when $$u$$ is discovered, there is a path from $$u$$ to $$v$$ made up **entirely of white vertices**.
{: .definition}

> In plain words: when DFS arrives at $$u$$, everything it can still reach through undiscovered vertices will end up inside $$u$$'s subtree.
{: .intuition}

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

> - A **strongly connected component** of $$G$$ is a **maximal** set of vertices $$C \subseteq V$$ such that every pair $$u, v$$ in $$C$$ are reachable from each other.
> - The **transpose** of $$G$$ is $$G^T = (V, E^T)$$ where $$E^T = \{(v, u) \mid (u, v) \in E\}$$: every arrow reversed.
> - $$G$$ and $$G^T$$ have **exactly the same SCCs**: $$u$$ and $$v$$ reach each other in $$G$$ iff they do in $$G^T$$.
{: .definition}

In plain words: an SCC is a largest possible group of nodes in which every node can reach every other node following the arrows. Every directed graph splits into SCCs with no overlap, and each node is in exactly one.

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

**Why it works** (the lemmas on the slides):
- The **component graph** $$G^{SCC}$$ has one vertex per SCC, and an edge from $$C_i$$ to $$C_j$$ if $$G$$ has an edge from some vertex in $$C_i$$ to some vertex in $$C_j$$.
- **Lemma**: if $$G$$ has a path from SCC $$C$$ to a different SCC $$C'$$, it cannot also have a path from $$C'$$ back to $$C$$. If it did, they'd be one SCC. So **$$G^{SCC}$$ has no cycles** (it's a DAG).
- For a set of vertices $$U$$, write $$f(U)$$ for the **latest finish time** in $$U$$ from the first DFS.
- **Lemma**: if $$G$$ has an edge from $$C$$ to $$C'$$, then $$f(C) > f(C')$$. The component an edge leaves always finishes later than the one it enters.
- **Corollary**: if $$G^T$$ has an edge from $$C$$ to $$C'$$, then $$f(C) < f(C')$$.
- So in the second DFS, starting from the highest remaining finish time, every edge leaving the current component in $$G^T$$ leads to a component that's **already been visited**. Each DFS tree is exactly one SCC. **Theorem**: the procedure correctly computes the SCCs.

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

> - A **test requirement** describes properties of test paths: what a test path must visit or tour.
> - A **test criterion** is a set of rules that define test requirements.
> - **Satisfaction**: given the set $$TR$$ of test requirements for a criterion $$C$$, a set of tests $$T$$ satisfies $$C$$ on a graph iff for every test requirement $$t \in TR$$, there is a test path in $$path(T)$$ that meets $$t$$.
{: .definition}

> A **graph coverage criterion** $$C$$ takes a graph $$G$$ and outputs a set of test requirements $$TR(C, G)$$. A test set $$T$$ *satisfies* $$C$$ on $$G$$ iff every test requirement in $$TR(C, G)$$ is *toured* by at least one test path in $$T$$.
{: .definition}

A **test requirement** is the thing you must cover: a node, an edge, a pair of edges, or a prime path. A **test path** is what you actually run.

The slides use two families of graph coverage criteria:
- **Structural coverage criteria**: defined only in terms of the graph's vertices and edges. These are this week's topic.
- **Data flow coverage criteria**: the graph is annotated with where variables are defined and used, and the requirements are based on those annotations (2.5).

The structural criteria: **node coverage, edge coverage, edge-pair coverage, path coverage** (complete and specified), **prime path coverage, complete round trip coverage, simple round trip coverage**.

### 2.3.2 Node Coverage (NC)

> **NC**: test set $$T$$ satisfies node coverage on graph $$G$$ iff for every **syntactically reachable** node $$n$$ in $$G$$, there is some path $$p$$ in $$path(T)$$ that visits $$n$$. $$TR$$ contains each reachable node in $$G$$.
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

> **EC**: $$TR$$ contains each reachable path of length **up to 1, inclusive**, in $$G$$. That's every edge (and every node).
{: .definition}

Edge coverage is **slightly stronger** than node coverage.

> Why "length up to 1" and not just "every edge"? The slides give two reasons:
> - It allows edge coverage for **a graph with one node and no edges**.
> - It makes **EC subsume NC**, because a path of length 0 is a single node.
{: .intuition}

<script type="application/json" class="graph-demo">
{"title": "The slides' example: why NC does not give you EC",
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

> The slides' example: $$1 \to 2$$, $$2 \to 3$$, $$1 \to 3$$. Node coverage: $$TR = \{1, 2, 3\}$$, test path $$[1, 2, 3]$$. Edge coverage: $$TR = \{(1,2), (1,3), (2,3)\}$$, test paths $$\{[1, 2, 3], [1, 3]\}$$.
>
> **Node coverage and edge coverage differ only when there is an edge in another sub-path between a pair of nodes**, as $$(1, 3)$$ is here, next to the path $$1, 2, 3$$.
{: .remember}

> The ebook says NC and EC differ when "multiple edges connect the same pair". The slides' wording is the one above: an extra edge **between a pair of nodes that another sub-path already connects**. Use the slides' wording.
{: .check}

### 2.3.4 Edge-Pair Coverage (EPC)

> **EPC**: $$TR$$ contains each reachable path of length **up to 2, inclusive**, in $$G$$. Paths of length up to 2 correspond to **pairs of edges**.
{: .definition}

- Again, "length up to 2" makes edge-pair coverage work for graphs with fewer than 2 edges.
- Edge pairs that go through a **self-loop** count too, for example $$[2, 2, 3]$$.

> NC = paths of length 0. EC = length ≤ 1. EPC = length ≤ 2. CPC = all paths.
{: .remember}

> Slide example: nodes 1, 2, 3 each have an edge into 4, and 4 has edges out to 5 and 6. $$TR_{EPC} = \{[1,4,5], [2,4,5], [3,4,5], [1,4,6], [2,4,6], [3,4,6]\}$$. Each pair needs its own test path here, so the test paths are the TRs themselves.
{: .worked}

On the diamond above, the edge-pairs are $$[1,2,4]$$ and $$[1,3,4]$$, so the same two tests give EPC as well. EPC starts to need more tests once there are **loops**, because it forces you to test how one iteration hands over to the next. Watch the running example below.

### 2.3.5 Complete Path Coverage (CPC) and Specified Path Coverage (SPC)

> - **Complete path coverage**: $$TR$$ contains **all paths** in $$G$$.
> - **Specified path coverage**: $$TR$$ contains a set $$S$$ of paths, where $$S$$ is specified by the user or tester, usually based on the team's needs.
{: .definition}

If a graph has a loop, it has **infinitely many paths**, so CPC is infeasible. It may not be a useful requirement anyway.

What should SPC ask for when there are loops? Loops have **boundary conditions** and **repeated executions**, and good tests don't run every iteration. The slides say to cover a loop by:
- running it at its boundary: **skip the loop** entirely, and
- running it **once** for a normal iteration.

**Prime paths were invented to deal with loops.**

### 2.3.6 Simple path coverage and prime path coverage (PPC)

> - A path from $$n_i$$ to $$n_j$$ is **simple** if no node appears more than once, except possibly the first and last node. So there are **no internal loops**, but a whole **loop is a simple path**.
> - A **prime path** is a simple path that does not appear as a **proper sub-path** of any other simple path.
{: .definition}

- **Simple path coverage**: $$TR$$ = every simple path. It's finite, but there are a lot of them, and most are pieces of longer ones.
- **Prime path coverage**: keep only the maximal simple paths, the **prime paths**.

> **PPC**: $$TR$$ contains each prime path in $$G$$.
{: .definition}

> It's **simple** path coverage, not *single* path coverage.
{: .quiz-trap}

> A prime path is a simple path that you can't make any longer, at either end, without repeating a node. Every loop shows up as a prime path that starts and ends at the same node. That's how PPC forces loops to be tested.
{: .intuition}

> A straight chain $$1 \to 2 \to 3 \to 4$$ has exactly **one** prime path, $$[1, 2, 3, 4]$$. Every other simple path, like $$[2, 3]$$ or $$[1, 2, 3]$$, sits inside it.
{: .worked}

> Slide 12: the graph $$1 \to 2$$, $$1 \to 3$$, $$2 \to 4$$, $$3 \to 4$$, $$4 \to 1$$ (a diamond whose bottom loops back to the top).
> - **Simple paths (23)**: [1,2,4,1], [1,3,4,1], [2,4,1,2], [2,4,1,3], [3,4,1,2], [3,4,1,3], [4,1,2,4], [4,1,3,4], [1,2,4], [1,3,4], [2,4,1], [3,4,1], [4,1,2], [4,1,3], [1,2], [1,3], [2,4], [3,4], [4,1], [1], [2], [3], [4]
> - **Prime paths (8)**: [2,4,1,2], [2,4,1,3], [1,3,4,1], [1,2,4,1], [3,4,1,2], [4,1,3,4], [4,1,2,4], [3,4,1,3]
>
> The two cycles (1,2,4 and 1,3,4) have 3 nodes each, giving 3 + 3 = 6 cycle prime paths. The other 2, [2,4,1,3] and [3,4,1,2], go from one cycle into the other.
{: .worked}

What the slides say about PPC:
- It **ensures loops are skipped as well as executed**.
- By touring all paths of length 0 and 1, it **subsumes node and edge coverage**.
- It **may or may not subsume edge-pair coverage**. The difference is self-loops: see the next diagram.
- Prime paths have no internal loops, but **test paths that meet PPC often need internal loops**. That's the only way to string several prime paths together.

<script type="application/json" class="graph-demo">
{"title": "The lectures' running example: NC, EC, EPC and the nine prime paths",
 "nodes": {"1": [40, 110], "2": [130, 40], "3": [220, 110], "4": [320, 40], "5": [320, 190], "6": [320, 290], "7": [430, 110]},
 "edges": [["1","2"], ["1","3"], ["2","3"], ["3","4"], ["3","5"], ["4","7"], ["5","7"], ["5","6"], ["6","5"]],
 "initial": ["1"], "final": ["7"],
 "labelPos": {"6": "right"},
 "steps": [
  {"text": "The lectures' running example (slides 9 and 15). 1 is the initial node, 7 is final, and 5 to 6 to 5 is a loop."},
  {"text": "<b>Node coverage</b>, test path 1 of 2: <b>[1, 2, 3, 4, 7]</b>.", "path": ["1", "2", "3", "4", "7"]},
  {"text": "Test path 2 of 2: <b>[1, 3, 5, 6, 5, 7]</b>. Together all 7 nodes are visited. These same two paths also give <b>edge coverage</b>: all 9 edges are used.", "path": ["1", "3", "5", "6", "5", "7"], "mark": ["1", "2", "3", "4", "7"]},
  {"text": "<b>Edge-pair coverage</b> has 11 requirements: [1,2,3] [1,3,4] [1,3,5] [2,3,4] [2,3,5] [3,4,7] [3,5,6] [3,5,7] [5,6,5] [6,5,6] [6,5,7]. The slides' test set has 4 paths. Path 1: <b>[1, 2, 3, 4, 7]</b> covers [1,2,3] [2,3,4] [3,4,7].", "path": ["1", "2", "3", "4", "7"]},
  {"text": "Path 2: <b>[1, 2, 3, 5, 7]</b> adds [2,3,5] [3,5,7].", "path": ["1", "2", "3", "5", "7"]},
  {"text": "Path 3: <b>[1, 3, 4, 7]</b> adds [1,3,4].", "path": ["1", "3", "4", "7"]},
  {"text": "Path 4: <b>[1, 3, 5, 6, 5, 6, 5, 7]</b> adds [1,3,5] [3,5,6] [5,6,5] <b>[6,5,6]</b> [6,5,7]. Going round the loop <b>twice</b> is the only way to get the pair [6,5,6].", "path": ["1", "3", "5", "6", "5", "6", "5", "7"]},
  {"text": "<b>Prime paths</b>: the slides say there are nine. Prime path 1: <b>[1, 2, 3, 4, 7]</b>.", "path": ["1", "2", "3", "4", "7"]},
  {"text": "2: <b>[1, 3, 4, 7]</b>", "path": ["1", "3", "4", "7"]},
  {"text": "3: <b>[1, 2, 3, 5, 7]</b>", "path": ["1", "2", "3", "5", "7"]},
  {"text": "4: <b>[1, 3, 5, 7]</b>. This one <b>skips the loop</b>.", "path": ["1", "3", "5", "7"]},
  {"text": "5: <b>[1, 2, 3, 5, 6]</b>. It can't go on to 5 again without repeating 5.", "path": ["1", "2", "3", "5", "6"]},
  {"text": "6: <b>[1, 3, 5, 6]</b>. This one <b>enters the loop once</b>.", "path": ["1", "3", "5", "6"]},
  {"text": "7: <b>[5, 6, 5]</b>, a cycle.", "path": ["5", "6", "5"]},
  {"text": "8: <b>[6, 5, 6]</b>, the same cycle starting at 6. It means <b>the loop runs more than once</b>.", "path": ["6", "5", "6"]},
  {"text": "9: <b>[6, 5, 7]</b>, leaving the loop. You can't extend it backwards: the only way into 6 is from 5, which would repeat 5.", "path": ["6", "5", "7"]},
  {"text": "<b>PPC test set.</b> <b>[1, 2, 3, 5, 6, 5, 6, 5, 7]</b> tours [1,2,3,5,6], [5,6,5], [6,5,6] and [6,5,7].", "path": ["1", "2", "3", "5", "6", "5", "6", "5", "7"]},
  {"text": "<b>[1, 3, 5, 6, 5, 7]</b> tours [1,3,5,6]. The four loop-free prime paths [1,2,3,4,7], [1,3,4,7], [1,2,3,5,7] and [1,3,5,7] are already complete test paths. <b>6 test paths in total.</b>", "path": ["1", "3", "5", "6", "5", "7"]}
 ]}
</script>

> On the running example, the slides sum up the nine prime paths as: $$[1,3,5,7]$$ is **skipping the loop**, $$[1,3,5,6]$$ is **executing the loop once**, and $$[6,5,6]$$ is **executing the loop more than once**.
{: .remember}

<script type="application/json" class="graph-demo">
{"title": "Why PPC does not always subsume EPC (slide 14)",
 "nodes": {"1": [40, 110], "2": [170, 110], "3": [300, 110]},
 "edges": [["1","2"], ["2","2"], ["2","3"]],
 "initial": ["1"], "final": ["3"],
 "steps": [
  {"text": "Node 2 has a <b>self-loop</b>. Edge-pair TR: <b>[1,2,3], [1,2,2], [2,2,3], [2,2,2]</b>, all paths of length 2. Prime path TR: just <b>[1,2,3]</b> and <b>[2,2]</b>."},
  {"path": ["1","2","3"], "text": "Test path <b>[1, 2, 3]</b> tours the prime path [1,2,3]."},
  {"path": ["1","2","2","3"], "text": "Test path <b>[1, 2, 2, 3]</b> tours the prime path [2,2]. <b>PPC is now satisfied.</b> For EPC it also covers [1,2,2] and [2,2,3]..."},
  {"path": ["1","2","2","3"], "text": "...but <b>[2,2,2]</b>, going round the self-loop twice in a row, is never toured. So this PPC test set does <b>not</b> satisfy EPC. That's why the slides say PPC \"may or may not subsume edge-pair coverage\"."},
  {"path": ["1","2","2","2","3"], "text": "You'd need <b>[1, 2, 2, 2, 3]</b> as well to get EPC."}
 ]}
</script>

### 2.3.7 Infeasible requirements and best-effort touring

- Some structural coverage requirements are **infeasible**: no test can tour them.
- Checking whether many structural requirements are feasible is **undecidable**.
- When side trips are not allowed, many criteria end up with infeasible requirements. But **always** allowing side trips weakens the criteria.

> **Best effort touring**: satisfy as many test requirements as possible **without** side trips, then allow side trips to try to satisfy the remaining ones.
{: .definition}

The ebook also describes PPC **with detours** as a further relaxation, for when even side trips can't reach a requirement.

### 2.3.8 Round-trip coverage

> - **Round trip path**: a prime path that starts and ends at the same node.
> - **Simple Round Trip Coverage (SRTC)**: $$TR$$ contains **at least one** round trip path for each reachable node in $$G$$ that begins and ends a round trip path.
> - **Complete Round Trip Coverage (CRTC)**: $$TR$$ contains **all** round trip paths for each reachable node in $$G$$.
{: .definition}

> Round-trip criteria **omit nodes and edges that are not on a round trip**, so they **do not subsume** edge-pair, edge or node coverage.
{: .quiz-trap}

### 2.3.9 Subsumption hierarchy

**$$C_1$$ subsumes $$C_2$$** means: every test set that satisfies $$C_1$$ automatically satisfies $$C_2$$. So $$C_1$$ is at least as strong. According to the ebook, this is the most-quizzed diagram in the course.

<script type="application/json" class="graph-demo">
{"title": "The lecture's subsumption figure (slide 21): an arrow A to B means A subsumes B",
 "box": true,
 "nodes": {"CPC": [160, 40], "PPC": [160, 120], "EPC": [60, 200], "CRTC": [300, 200], "EC": [60, 280], "SRTC": [300, 280], "NC": [60, 360]},
 "edges": [["CPC","PPC"], ["PPC","EC"], ["PPC","CRTC"], ["EPC","EC"], ["CRTC","SRTC"], ["EC","NC"]],
 "steps": [
  {"path": ["CPC","PPC","EC","NC"], "text": "The main chain: <b>CPC subsumes PPC, PPC subsumes EC, EC subsumes NC</b>. PPC covers every path of length 0 and 1, so it gets NC and EC."},
  {"path": ["EPC","EC"], "text": "<b>EPC subsumes EC</b>. But notice there is <b>no arrow from PPC to EPC</b>: with self-loops, prime paths can miss edge pairs (see the diagram in 2.3.6)."},
  {"path": ["PPC","CRTC","SRTC"], "text": "<b>PPC subsumes CRTC</b> (a round trip is a prime path), and <b>CRTC subsumes SRTC</b> (every round trip, versus at least one per node)."},
  {"edges": [["CPC","PPC"],["PPC","EC"],["EC","NC"],["EPC","EC"],["PPC","CRTC"],["CRTC","SRTC"]], "text": "The full figure. Round-trip coverage <b>does not</b> subsume NC, EC or EPC: it ignores nodes and edges that aren't on a cycle. And CPC (all paths) of course covers everything, edge pairs included."}
 ]}
</script>

> From the slide figure:
> - **CPC → PPC → EC → NC**
> - **EPC → EC**
> - **PPC → CRTC → SRTC**
> - **No arrow between PPC and EPC.** Neither subsumes the other.
{: .remember}

> **P**rime **P**aths **P**ass the **P**airs: PPC skips straight past EPC to EC, because a self-loop pair like [2,2,2] is not inside any prime path.
{: .memory-trick}

> - "Edge-pair coverage subsumes prime path coverage": **false**.
> - "Prime path coverage subsumes edge-pair coverage": **false** on the slides ("may or may not": self-loops).
> - "Prime path coverage subsumes edge coverage / node coverage": **true**.
> - "EC subsumes EPC": **false**. You can use every edge without testing every *pair*, e.g. never running a loop twice in a row.
> - "NC subsumes EC": **false**. See the triangle example.
> - "Round trip coverage subsumes edge coverage": **false**.
{: .quiz-trap}

> The ebook's chain is **NC ≤ EC ≤ EPC ≤ PPC ≤ CPC**, which puts EPC under PPC. The lecture's figure (slide 21) does **not**: PPC points to EC, and EPC is a separate branch that also points to EC. Slide 13 says PPC "may or may not subsume edge-pair coverage". Answer by the slides.
{: .check}

## 2.4 Algorithms for Structural Graph Coverage

The goal: model software artifacts (code, design, requirements) as graphs, and work out the test paths each criterion needs. Every criterion involves **two things**:
- the **test requirements**: how to find and list them, and
- the **test paths** that meet them, if they are feasible.

The slides skip the undecidability results about whether a requirement is feasible.

**Node and edge coverage.** The TRs are already part of the graph: the set of nodes for NC, and the set of edges and nodes for EC. Test paths come from **a simple modification of BFS**, since BFS gives (shortest) paths to every reachable node.

**Edge-pair coverage.** The TR is every path of length 2, **including ones through self-loops**. At the basic level, the TRs themselves are the test paths, and for many graphs you can't do better.

```
for each node u in the graph
    for each node v in Adj[u]
        for each node w in Adj[v]
            output path u--v--w
```

**Specified path coverage.** Without loops, the set of all paths is finite, so complete and specified path coverage are both feasible. **With loops, specified path coverage is the only feasible one.** A simple modification of BFS gives both its TRs and its test paths.

### 2.4.1 Computing prime paths: the enumeration algorithm

Prime paths are maximal simple paths, and listing them as a TR takes some work. The slides' algorithm:
1. List all simple paths **in order of increasing length**, starting with every single node (length 0).
2. To get the paths of length $$k+1$$, take each path of length $$k$$ that isn't marked, and extend it with every node reachable from its last node, **unless that node is already in the path and is not the first node**.
3. Mark a path **`!`** if it can't be extended (it reached a node with no way on, such as a final node with no outgoing edges, or every next node would repeat). Mark it **`*`** if it's a **simple cycle** (back at its first node). Marked paths aren't extended.
4. Repeat until paths of length $$\lvert V \rvert - 1$$. This always ends, because a simple path can't be longer than that.
5. The **prime paths** are the marked paths that are not a sub-path of another path on the list.

<script type="application/json" class="graph-demo">
{"title": "The lecture's prime path example (slides 9 to 18)",
 "nodes": {"0": [80, 60], "1": [200, 60], "2": [320, 120], "3": [320, 30], "4": [80, 175], "5": [200, 175], "6": [140, 265]},
 "edges": [["0","1"], ["0","4"], ["1","2"], ["1","5"], ["2","3"], ["3","1"], ["4","4", 180], ["4","6"], ["5","6"]],
 "initial": ["0"], "final": ["6"],
 "steps": [
  {"text": "The lecture's example. 0 is initial and 6 is final. There's a loop 1, 2, 3, 1 and a <b>self-loop</b> on 4. The algorithm lists all simple paths in order of increasing length, picking out prime paths as it goes."},
  {"text": "<b>Length 0 (7 paths):</b> [0] [1] [2] [3] [4] [5] <b>[6]!</b><br>The ! means [6] can't be extended: 6 is a final node with no outgoing edges."},
  {"text": "<b>Length 1 (9 paths):</b> [0,1] [0,4] [1,2] [1,5] [2,3] [3,1] <b>[4,4]*</b> <b>[4,6]!</b> <b>[5,6]!</b><br>The * means the path is already a simple cycle, so it can't be extended either."},
  {"text": "<b>Length 2 (8 paths):</b> [0,1,2] [0,1,5] <b>[0,4,6]!</b> [1,2,3] <b>[1,5,6]!</b> [2,3,1] [3,1,2] [3,1,5]<br>Only paths without ! or * are extended. [0,4] can't take the self-loop again, because 4 is already in the path and isn't the first node."},
  {"text": "<b>Length 3 (7 paths):</b> <b>[0,1,2,3]!</b> <b>[0,1,5,6]!</b> <b>[1,2,3,1]*</b> <b>[2,3,1,2]*</b> [2,3,1,5] <b>[3,1,2,3]*</b> <b>[3,1,5,6]!</b><br>[0,1,2,3] gets ! because its only way on is back to 1, which would repeat 1."},
  {"text": "<b>Length 4 (1 path):</b> <b>[2,3,1,5,6]!</b><br>Nothing is left to extend, and a simple path can't be longer than |V| - 1 anyway. <b>32 simple paths in total.</b> The prime paths are the ! and * paths that aren't inside a longer one. For example [1,5,6]! is inside [0,1,5,6], so it's dropped."},
  {"text": "Prime path 1 of 8: <b>[4, 4]*</b>, the self-loop.", "path": ["4", "4"]},
  {"text": "2 of 8: <b>[0, 4, 6]!</b>", "path": ["0", "4", "6"]},
  {"text": "3 of 8: <b>[0, 1, 2, 3]!</b>", "path": ["0", "1", "2", "3"]},
  {"text": "4 of 8: <b>[0, 1, 5, 6]!</b>", "path": ["0", "1", "5", "6"]},
  {"text": "5 of 8: <b>[1, 2, 3, 1]*</b>", "path": ["1", "2", "3", "1"]},
  {"text": "6 of 8: <b>[2, 3, 1, 2]*</b>", "path": ["2", "3", "1", "2"]},
  {"text": "7 of 8: <b>[3, 1, 2, 3]*</b>. A 3-node cycle gives 3 prime paths, one starting at each of its nodes.", "path": ["3", "1", "2", "3"]},
  {"text": "8 of 8: <b>[2, 3, 1, 5, 6]!</b>, the longest one.", "path": ["2", "3", "1", "5", "6"]},
  {"text": "<b>Test paths.</b> Start with the longest prime path and extend it to the initial and final nodes: [2,3,1,5,6] becomes <b>[0, 1, 2, 3, 1, 2, 3, 1, 5, 6]</b>. This tours [0,1,2,3], [1,2,3,1], [2,3,1,2], [3,1,2,3], and [2,3,1,5,6] itself.", "path": ["0", "1", "2", "3", "1", "2", "3", "1", "5", "6"]},
  {"text": "<b>[0, 1, 5, 6]</b> is already a test path.", "path": ["0", "1", "5", "6"]},
  {"text": "<b>[0, 4, 6]</b>", "path": ["0", "4", "6"]},
  {"text": "<b>[0, 4, 4, 6]</b> goes round the self-loop. These 4 test paths tour all 8 prime paths.", "path": ["0", "4", "4", "6"]}
 ]}
</script>

> **Each cycle gives one prime path per node on it.** The cycle 1, 2, 3 has 3 nodes, so it gives 3 prime paths: [1,2,3,1], [2,3,1,2], [3,1,2,3]. A self-loop gives 1: [4,4]. Use this to check your count.
{: .exam-tip}

### 2.4.2 Test paths for prime path coverage

The slides' outline:
1. Start with the **longest** prime paths and extend each one to the initial node and to a final node.
2. Each extended path also tours some shorter prime paths, so cross those off.
3. Repeat until every prime path is toured.

In the example, the slides' complete list is [0,1,2,3,1,5,6], [0,1,2,3,1,2,3,1,5,6], [0,1,5,6], [0,4,6], [0,4,4,6]. **That isn't optimal**: the first is contained in the second, so it can be dropped, which leaves 4.

> - Getting test paths from a TR mostly uses algorithms that **extend BFS / DFS**. They may or may not give an optimal set.
> - There are several notions of an "optimal" set of test paths, and many algorithms for finding one are **NP-complete**.
> - **Symbolic execution** is another way to get test paths. It comes later in the course.
{: .remember}

The textbook's website has a graph coverage web app that computes TRs and test paths for any graph you type in: [cs.gmu.edu:8443/offutt/coverage/GraphCoverage](https://cs.gmu.edu:8443/offutt/coverage/GraphCoverage). It's a good way to check your answers.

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

$$\text{coverage}(T, C) = \dfrac{\text{number of requirements in } TR(C) \text{ toured by some path in } T}{\lvert TR(C) \rvert}$$

> A common PYQ: "Given these test paths, what node / edge / edge-pair coverage do they achieve?" List the TRs, tick the ones toured, and divide.
{: .exam-tip}

> Diamond graph from 2.3.2, test set $$\{[1, 2, 4]\}$$: NC = 3/4 = 75%, EC = 2/4 = 50%, EPC = 1/2 = 50% (it tours the edge-pair $$[1,2,4]$$, not $$[1,3,4]$$).
{: .worked}

### 2.4.5 Worked example: a loop CFG

`i = 0; while (i < n) i++;` gives the graph 1 to 2, 2 to 3, 3 to 2, 2 to 4. Node 1 is `i = 0`, node 2 is the loop test, node 3 is `i++`, and node 4 is after the loop.

<script type="application/json" class="graph-demo">
{"title": "Worked example: prime paths of a while-loop CFG",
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

| Criterion | Test requirements | Test paths needed |
|---|---|---|
| NC | {1, 2, 3, 4} | **1**: [1,2,3,2,4] (n = 1) |
| EC | {(1,2), (2,3), (3,2), (2,4)} | **1**: [1,2,3,2,4] (n = 1) |
| EPC | [1,2,3], [1,2,4], [2,3,2], [3,2,3], [3,2,4] | **2**: [1,2,4] (n = 0) and [1,2,3,2,3,2,4] (n = 2) |
| PPC | the same five paths | **2**: the same two |

> The ebook says EPC needs **three** test paths here: [1,2,4], [1,2,3,2,4] and [1,2,3,2,3,2,4]. Three works, but it isn't the minimum. [1,2,3,2,3,2,4] already tours [1,2,3], [2,3,2], [3,2,3] and [3,2,4], so **two** are enough. It also says $$[2,3,2]$$ "may be merged into" $$[3,2,3]$$. It can't: they are separate prime paths.
{: .check}

> In this graph the edge-pairs and the prime paths happen to be the same five paths, so EPC and PPC need the same tests. That's a coincidence of this small graph. In general the two TRs differ, and neither criterion subsumes the other (2.3.9).
{: .remember}

## 2.5 Data Flow Coverage Criteria

Your notes put data flow in Week 2, so it's here. But the **Week 2 slides only name it**, as the second family of graph coverage criteria next to structural coverage. The details are in the ebook's Week 3 (section 3.2) and, presumably, the Week 3 lectures. Treat this section as a preview, and it will be checked against those slides when they arrive.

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
> - **Visit** a node or edge: it occurs in the path. **Tour** a path: it's a sub-path. **Sidetrip**: comes back to the same node (every edge of q in order). **Detour**: rejoins at the successor (every node of q in order).
> - **BFS** uses a queue, colours white/blue/black, and gives shortest paths ($$v.d = \delta(s, v)$$). **DFS** uses a stack, colours white/gray/black, and gives d/f times, a depth-first forest, topological sort, cycles and SCCs. Both are $$O(V+E)$$ with lists and $$O(V^2)$$ with a matrix.
> - **DFS edges**: white means tree, gray means back (a cycle), black and discovered later means forward, black and discovered earlier means cross.
> - **Strongly connected**: paths both ways, following arrows. **Weakly**: connected once arrows are ignored.
> - **SCC algorithm**: DFS(G) for finish times, reverse the edges, DFS(G<sup>T</sup>) in decreasing f. Each tree is one SCC.
> - **Simple path**: no repeats except first = last. **Prime path**: a simple path that can't be extended.
> - **Subsumption (slides)**: CPC → PPC → EC → NC, EPC → EC, PPC → CRTC → SRTC. **PPC does not subsume EPC** (self-loops). Data flow: PPC → ADUP → AU → AD.
> - **Prime path algorithm**: list simple paths by length, ! for can't-extend, * for cycles, stop at length $$\lvert V \rvert - 1$$, keep the maximal ones.
> - **DFS theorems**: parenthesis (intervals nest or are disjoint), white path (descendant iff reachable by white vertices at discovery), undirected DFS has only tree and back edges.
{: .remember}

### Most important quiz points for Week 2

1. In a directed graph, the edge $$(u, v)$$ is not the same as $$(v, u)$$.
2. A simple path may have first node = last node. That's how cycles count as simple paths.
3. PPC subsumes EC and NC but **not necessarily EPC** (slides: "may or may not", because of self-loops). CPC subsumes everything but is infinite with loops.
4. EC is defined as "paths of length up to 1" so that it subsumes NC.
5. Sidetrips and detours are used only when the prime path itself is infeasible.
6. Each cycle of $$k$$ nodes gives $$k$$ prime paths, one starting at each node. A self-loop gives one.
7. Round-trip coverage does **not** subsume NC, EC or EPC.
8. NC and EC differ only when an extra edge joins two nodes that another sub-path already connects.
9. A back edge in DFS means there is a cycle.
10. SCC: second DFS on the **reversed** graph, in **decreasing finish time**.

### How Week 2 is asked

From the ebook's seven Quiz 1 papers. These are patterns from a third-party summary, not the original papers.

| Pattern | What to do |
|---|---|
| "Which sub-path of P is a detour but not a sidetrip?" | Find where P leaves q. Same node means sidetrip. Next node of q, with an edge of q skipped, means detour. |
| "How many prime paths does this CFG have?" | Use the enumeration in 2.4.1. Remember each cycle gives one prime path per node on it. |
| "Minimum test paths for NC / EC / EPC / PPC" | List the TRs, then merge them into as few test paths from $$N_0$$ to $$N_f$$ as possible. |
| "Which test set satisfies PPC?" | Check every prime path is toured by some option path. Wrong options usually miss one. |
| "Which subsumption statements are true?" | Use the slide figure in 2.3.9. Arrows only point downwards, and there is no arrow between PPC and EPC. |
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

<details><summary>9. True or false, by the slides: "Edge-pair coverage subsumes prime path coverage", "Prime path coverage subsumes edge-pair coverage", "Prime path coverage subsumes edge coverage".</summary>False, false, true. Neither of PPC and EPC subsumes the other: with a self-loop on 2, the PPC test set {[1,2,3], [1,2,2,3]} never tours the edge pair [2,2,2]. PPC does subsume EC and NC.</details>

<details><summary>10. List the prime paths of 0→1, 0→4, 1→2, 1→5, 2→3, 3→1, 4→4, 4→6, 5→6.</summary>Eight: [4,4], [0,4,6], [0,1,2,3], [0,1,5,6], [1,2,3,1], [2,3,1,2], [3,1,2,3], [2,3,1,5,6]. Four test paths cover them: [0,1,2,3,1,2,3,1,5,6], [0,1,5,6], [0,4,6], [0,4,4,6].</details>

<details><summary>11. By the parenthesis theorem, can a DFS give u the interval [2, 7] and v the interval [5, 9]?</summary>No. Two intervals are either nested or disjoint, never partly overlapping. [2,7] and [5,9] partly overlap.</details>

<details><summary>12. For y = x + 1 (node 1), if (y > 0) (node 2), y = y * 2 (node 3), return y (node 4): why is [1, 2, 3, 4] not a du-path from the def at 1 to the use at 4?</summary>y is redefined at node 3, inside the path, so the path is not def-clear for y.</details>
