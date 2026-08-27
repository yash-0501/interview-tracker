// Starter templates offered when creating a new tracker.

const TEMPLATES = [
  {
    key: "blank",
    name: "Blank",
    description: "Start empty — add your own sections, weeks, and tasks.",
    subtitle: "",
    months: [],
  },
  {
    key: "interview-prep",
    name: "Interview prep (3-month plan)",
    description: "Python internals, DSA, system design, and ML — 12 weeks.",
    subtitle: "Python fundamentals · DSA · system design · ML",
    months: [
      { title: "Month 1 — Python fundamentals & internals", weeks: [
        { title: "Week 1: Memory model & object system", tasks: [
          "Explain stack vs heap and why Python variables are references, not boxes",
          "Mutable vs immutable — why immutability enables safe hashing",
          "Reference counting + why cyclic GC exists as a supplement",
          "pymalloc / arenas / pools — why CPython avoids malloc() per object",
          "Mock: explain memory for x = [1,2,3] out loud, no notes"
        ]},
        { title: "Week 2: GIL & concurrency", tasks: [
          "Explain what the GIL actually locks (bytecode execution, not the process)",
          "Build the CPU-bound vs I/O-bound decision tree from memory",
          "Justify threading vs multiprocessing vs asyncio with a real scenario each",
          "Explain why NumPy/Pandas can scale with threads despite the GIL"
        ]},
        { title: "Week 3: Data structures internals", tasks: [
          "List vs tuple vs dict vs set — justify a pick, not just recite differences",
          "Hashing deep dive: why lists aren't hashable, why tuples can be",
          "Connect Python dict hashing to Redis/memcached-style lookup",
          "Practice the classic 'can a list be a dict key' trap question"
        ]},
        { title: "Week 4: Functions, scope, closures, decorators", tasks: [
          "Mutable default argument pitfall — explain the 'why' (eval at def time)",
          "LEGB + late binding in loops, and the default-arg fix",
          "Build a decorator from scratch using functools.wraps, with args",
          "Explain how Flask/pytest/property use closures under the hood"
        ]}
      ]},
      { title: "Month 2 — DSA", weeks: [
        { title: "Week 5: Arrays, strings, hashing", tasks: [
          "Two pointers pattern — when and why it beats brute force",
          "Sliding window pattern — identify the problem shape that signals it",
          "Prefix sums for range-query problems",
          "Solve 15-20 problems (Two Sum, Group Anagrams, Longest Substring)"
        ]},
        { title: "Week 6: Linked lists, stacks, queues, trees", tasks: [
          "Recursion fundamentals — base case + recursive case, trace by hand",
          "Tree traversal: in/pre/post-order, when each is useful",
          "BFS vs DFS — justify choice by problem shape (shortest path vs exists-path)",
          "Connect traversal to real systems: file systems, org charts, dependency graphs"
        ]},
        { title: "Week 7: Graphs, heaps, greedy", tasks: [
          "Adjacency list vs matrix — why list wins for sparse real-world graphs",
          "Dijkstra's algorithm and its real-world anchor (routing/maps)",
          "Union-Find — why it's the right tool for connected components",
          "Topological sort for dependency resolution"
        ]},
        { title: "Week 8: Dynamic programming + mock rounds", tasks: [
          "1D DP: climbing stairs, house robber",
          "2D DP: edit distance, longest common subsequence",
          "Name the two DP properties (overlapping subproblems + optimal substructure) out loud before solving",
          "2 full timed mock coding interviews"
        ]}
      ]},
      { title: "Month 3 — System design, ML & integration", weeks: [
        { title: "Week 9-10: System design fundamentals", tasks: [
          "Caching: hit ratio vs staleness tradeoff, when to use it",
          "DB indexing — why B-trees for range queries, not hash tables",
          "CAP theorem — argue both sides with a real service example",
          "Design 4 systems: URL shortener, rate limiter, news feed, chat system",
          "Tie a DSA structure into a design answer (e.g. deque for rate limiter)"
        ]},
        { title: "Week 11: ML fundamentals", tasks: [
          "Bias-variance tradeoff and why L1 vs L2 regularization differ geometrically",
          "Precision vs recall tradeoff — pick one for fraud detection vs spam filtering",
          "Know one production deployment story for gradient boosting on tabular data",
          "Walk the full ML pipeline: data to features to training to serving to monitoring"
        ]},
        { title: "Week 12: Integration, weak spots, full mocks", tasks: [
          "Re-explain all Month 1 'whys' from memory, no notes",
          "Run 3-4 full mixed mock interviews across all tracks",
          "Build a 1-page cheat sheet of your 10 weakest topics",
          "Final review pass — close every open task or note why it's parked"
        ]}
      ]}
    ],
  },
];

function findTemplate(key) {
  return TEMPLATES.find((t) => t.key === key);
}

module.exports = { TEMPLATES, findTemplate };
