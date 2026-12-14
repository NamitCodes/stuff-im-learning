# Data flow coverage: draft moved out of the Week 2 note

Moved here on 2026-12-14 at the user's request, to go into the Week 3 note. Built from the ebook's section 3.2. Not yet checked against the Week 3 slides. The diagram uses assets/js/graph-demo.js.

## Data Flow Coverage Criteria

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


## Self-check question
<details><summary>12. For y = x + 1 (node 1), if (y > 0) (node 2), y = y * 2 (node 3), return y (node 4): why is [1, 2, 3, 4] not a du-path from the def at 1 to the use at 4?</summary>y is redefined at node 3, inside the path, so the path is not def-clear for y.</details>

## Subsumption lines removed from the Week 2 quick revision

- Data flow: PPC → All-du-Paths → All-Uses → All-Defs. All-Uses → Edge Coverage (ebook).
