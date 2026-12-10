// ============================================
// Computer Science & Engineering — CS101, CS201, CS301
// ============================================

import type { CourseCurriculum } from './types.js';

export const CSE: CourseCurriculum[] = [
  // ---------------------------------------------------------------- CS101
  {
    code: 'CS101',
    description:
      'Problem solving with the C language: algorithms and flowcharts, data types and control flow, arrays and strings, functions and recursion, pointers, structures and file handling.',
    modules: [
      {
        number: 1,
        title: 'Introduction to Computers and Problem Solving',
        hours: 8,
        description: 'From a problem statement to an algorithm, a flowchart and a first C program.',
        topics: ['Components of a computer system', 'Algorithms and pseudocode', 'Flowchart symbols', 'Compilation, linking and execution', 'Structure of a C program', 'printf and scanf'],
        notes: `## Algorithms, flowcharts and the first C program

An **algorithm** is a finite, unambiguous sequence of steps that solves a problem. A good algorithm has a clear input, a defined output, definiteness (each step is precise), finiteness (it terminates) and effectiveness (each step is basic enough to be carried out).

**Pseudocode** writes the algorithm in structured English (READ, IF…THEN…ELSE, WHILE, PRINT). A **flowchart** draws it with standard symbols: oval = start/stop, parallelogram = input/output, rectangle = process, diamond = decision, arrows = flow of control.

### From source code to running program
1. **Editing** — the programmer writes \`prog.c\`.
2. **Preprocessing** — \`#include\` and \`#define\` directives are expanded.
3. **Compilation** — the compiler translates C into object code and reports syntax errors.
4. **Linking** — object code is combined with library code (e.g. \`printf\` from the standard library) into an executable.
5. **Loading and execution** — the OS loads the program into memory and runs \`main()\`.

### Structure of a C program
Documentation comments, preprocessor directives, global declarations, then \`int main(void) { ... return 0; }\`. Statements end with a semicolon. \`printf("%d", x)\` prints using format specifiers (%d int, %f float, %c char, %s string); \`scanf("%d", &x)\` reads input into the address of x.

Example — sum of two numbers: read a and b, compute sum = a + b, print sum.`,
      },
      {
        number: 2,
        title: 'Data Types, Operators and Control Flow',
        hours: 10,
        description: 'Representing data in C and controlling the order of execution.',
        topics: ['Basic data types and sizes', 'Constants and variables', 'Operators and precedence', 'Type conversion and casting', 'if, if-else, else-if ladder, switch', 'for, while, do-while loops', 'break, continue, goto'],
        notes: `## Data types and operators
C's basic types are **char** (1 byte), **int** (typically 4 bytes), **float** (4 bytes, ~6 significant digits) and **double** (8 bytes, ~15 digits). Modifiers short, long, signed and unsigned change range. Constants can be literals (10, 3.14, 'A', "text"), \`#define PI 3.14159\` or \`const int MAX = 100;\`.

Operator groups: arithmetic (+ - * / %), relational (< <= > >= == !=), logical (&& || !), bitwise (& | ^ ~ << >>), assignment (= += -=), increment/decrement (++ --), conditional (?:) and sizeof. **Precedence**: unary > multiplicative > additive > shift > relational > equality > bitwise > logical AND > logical OR > conditional > assignment. Integer division truncates: 7 / 2 = 3, while 7 % 2 = 1.

**Implicit conversion** promotes the narrower operand (int + double → double). **Explicit casting**: \`(float) a / b\` forces real division.

## Control flow
- **if / else / else-if ladder** chooses between alternatives; **switch** selects among integer/char cases — remember \`break\`, otherwise execution falls through.
- **while** checks the condition first (may run zero times); **do-while** runs the body at least once; **for (init; condition; update)** is used when the number of iterations is known.
- **break** exits the nearest loop or switch; **continue** skips to the next iteration.

Example: a for loop computing factorial — fact = 1; for (i = 1; i <= n; i++) fact *= i;`,
      },
      {
        number: 3,
        title: 'Arrays and Strings',
        hours: 9,
        description: 'Storing collections of data and the classic searching and sorting algorithms.',
        topics: ['One-dimensional arrays', 'Two-dimensional arrays and matrices', 'Linear and binary search', 'Bubble, selection and insertion sort', 'Character arrays and strings', 'string.h functions'],
        notes: `## Arrays
An **array** stores elements of the same type in contiguous memory: \`int marks[5];\`. Indices run from 0 to n-1; C does not check bounds, so writing marks[5] is undefined behaviour. A **2-D array** \`int a[3][4]\` is stored row-major; element a[i][j] is at offset i*4 + j. Matrix addition uses two nested loops; matrix multiplication uses three: c[i][j] += a[i][k] * b[k][j].

## Searching
- **Linear search** checks each element — O(n), works on unsorted data.
- **Binary search** works on sorted data: compare with the middle element, then search the left or right half — O(log n).

## Sorting
- **Bubble sort** repeatedly swaps adjacent out-of-order pairs; after pass i the largest i elements are in place — O(n²).
- **Selection sort** selects the minimum of the unsorted part and swaps it to the front — O(n²), at most n-1 swaps.
- **Insertion sort** inserts each element into the sorted prefix — O(n²) worst case, O(n) when nearly sorted.

## Strings
A string is a char array terminated by the null character '\\0': \`char name[20] = "Asha";\`. Read with \`scanf("%s", name)\` (stops at whitespace) or \`fgets(name, 20, stdin)\`. Functions in string.h: **strlen** (length without '\\0'), **strcpy** (copy), **strcat** (concatenate), **strcmp** (returns 0 when equal, negative/positive otherwise), strrev (non-standard).`,
      },
      {
        number: 4,
        title: 'Functions and Recursion',
        hours: 8,
        description: 'Modular programming with functions, parameter passing, scope and recursion.',
        topics: ['Function declaration, definition and call', 'Call by value and call by reference', 'Passing arrays to functions', 'Scope, lifetime and storage classes', 'Recursion and the call stack', 'Recursive factorial, Fibonacci, Tower of Hanoi'],
        notes: `## Functions
A function groups statements that perform one task. A **prototype** (\`int max(int, int);\`) declares the return type and parameters; the **definition** supplies the body; the **call** passes actual arguments. Benefits: reuse, readability, easier testing.

**Call by value** copies arguments — changes inside the function do not affect the caller. **Call by reference** passes addresses (pointers) so the function can modify the caller's variables, e.g. \`void swap(int *a, int *b)\`. Arrays are always passed as a pointer to their first element, so a function can modify array contents.

## Scope and storage classes
- **auto** — default for local variables; stored on the stack; lifetime = the block.
- **register** — hint to keep the variable in a CPU register; its address cannot be taken.
- **static** — local static variables keep their value between calls; global static limits visibility to the file.
- **extern** — declares a global variable defined in another file.

## Recursion
A recursive function calls itself. Every recursion needs a **base case** that stops it and a **recursive case** that moves towards the base case. Each call gets its own stack frame; missing base cases cause stack overflow.
- factorial(n) = 1 if n == 0, else n * factorial(n-1).
- fib(n) = n if n < 2, else fib(n-1) + fib(n-2) — exponential time; iteration or memoisation is O(n).
- Tower of Hanoi moves n discs in 2ⁿ − 1 moves: move n-1 discs to the auxiliary peg, move the largest disc, move n-1 discs onto it.`,
      },
      {
        number: 5,
        title: 'Pointers, Structures and File Handling',
        hours: 10,
        description: 'Memory addresses, dynamic allocation, user-defined types and persistent files.',
        topics: ['Pointer declaration and dereferencing', 'Pointer arithmetic and arrays', 'Dynamic memory: malloc, calloc, realloc, free', 'Structures, arrays of structures, nested structures', 'Unions and enums', 'File operations: fopen, fprintf, fscanf, fgets, fclose'],
        notes: `## Pointers
A **pointer** stores an address: \`int x = 5; int *p = &x;\` — \`*p\` (dereference) gives 5. Pointer arithmetic is scaled by the size of the pointed type: if p points to an int array element, p + 1 points to the next int. For arrays, a[i] is equivalent to *(a + i). A **NULL** pointer points nowhere; dereferencing it crashes the program. A **dangling pointer** refers to freed memory.

## Dynamic memory (stdlib.h)
- **malloc(n)** allocates n bytes (uninitialised) and returns void*, or NULL on failure.
- **calloc(count, size)** allocates and zero-initialises.
- **realloc(p, n)** resizes a block.
- **free(p)** releases it — every malloc needs a matching free, otherwise memory leaks.

## Structures and unions
A **structure** groups related fields of different types: \`struct Student { int roll; char name[30]; float cgpa; };\`. Access members with the dot operator (s.roll) or the arrow operator through a pointer (ptr->roll). A **union** shares one memory area among its members — its size is that of the largest member, and only one member is valid at a time. **enum** names integer constants.

## Files (stdio.h)
\`FILE *fp = fopen("data.txt", "r");\` — modes "r" read, "w" write (truncates), "a" append, "r+" read/write, "rb"/"wb" binary. Always check fp != NULL. Use fprintf/fscanf for formatted I/O, fgets/fputs for lines, fread/fwrite for binary records, and fclose(fp) when done.`,
      },
    ],
    textbooks: [
      { title: 'The C Programming Language', authors: 'Brian W. Kernighan, Dennis M. Ritchie', publisher: 'Prentice Hall / Pearson', edition: '2nd', year: 1988, kind: 'TEXTBOOK' },
      { title: 'Programming in ANSI C', authors: 'E. Balagurusamy', publisher: 'McGraw Hill Education', kind: 'TEXTBOOK' },
      { title: 'Let Us C', authors: 'Yashavant Kanetkar', publisher: 'BPB Publications', kind: 'REFERENCE' },
      { title: 'Computer Fundamentals and Programming in C', authors: 'Reema Thareja', publisher: 'Oxford University Press', kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — Problem Solving through Programming in C (IIT Kharagpur)',
        url: 'https://nptel.ac.in/courses/106105171',
        description: 'Free 12-week NPTEL video course by Prof. Anupam Basu covering C basics, branching, loops, arrays, strings, functions, recursion, structures and pointers.',
      },
    ],
    questionBank: `## CS101 Question bank

### Short answer (2 marks)
1. Define an algorithm and list its characteristics.
2. Differentiate between a compiler and an interpreter.
3. What is the difference between while and do-while loops?
4. Why must a C string end with '\\0'?
5. What is the difference between call by value and call by reference?
6. What does malloc return when memory cannot be allocated?

### Long answer (10 marks)
1. Draw a flowchart and write a C program to check whether a number is prime.
2. Write a C program to sort n numbers using bubble sort. Trace it for 5, 1, 4, 2, 8.
3. Explain storage classes in C with an example of each.
4. Write recursive and iterative functions for the nth Fibonacci number and compare their time complexity.
5. Define a structure for a student (roll, name, marks of 3 subjects) and write a program to print the topper.
6. Explain file opening modes in C and write a program that copies one file into another.`,
    assignment: {
      title: 'Assignment 1 — Arrays, searching and sorting',
      moduleNumber: 3,
      maxMarks: 20,
      description:
        'Write a C program that reads n integers into an array, sorts them with insertion sort and then uses binary search to find a key entered by the user. Explain why binary search needs sorted data and state the time complexity of both algorithms.',
      instructions: 'Submit the program and a short explanation (half a page). Include one sample input/output run. You may attach a .c file or a PDF.',
      sampleAnswers: [
        'Program: I read n and the array, then sort with insertion sort: for i = 1 to n-1, key = a[i], j = i-1; while j >= 0 and a[j] > key shift a[j] to a[j+1]; place key at a[j+1]. Binary search: low = 0, high = n-1; while low <= high, mid = (low+high)/2; if a[mid] == key return mid; if a[mid] < key low = mid+1 else high = mid-1. Explanation: binary search halves the search space each step, which only works if the elements are in order, otherwise discarding half the array could discard the key. Insertion sort is O(n^2) in the worst case and O(n) when the input is nearly sorted; binary search is O(log n). Sample run: input 5 3 9 1 7, key 7 -> sorted 1 3 5 7 9, found at index 3.',
        'i used bubble sort to sort the array and then linear search. binary search is fast. output: found.',
      ],
    },
  },

  // ---------------------------------------------------------------- CS201
  {
    code: 'CS201',
    description:
      'Abstract data types and their analysis: complexity, linked lists, stacks and queues, trees and heaps, graphs, sorting, searching and hashing.',
    modules: [
      {
        number: 1,
        title: 'Introduction and Complexity Analysis',
        hours: 7,
        description: 'Measuring algorithms with asymptotic notation and solving recurrences.',
        topics: ['Abstract data types', 'Time and space complexity', 'Big-O, Omega and Theta notation', 'Best, worst and average case', 'Recurrence relations and the Master theorem', 'Arrays as an ADT'],
        notes: `## Abstract data types and complexity
An **abstract data type (ADT)** specifies *what* operations a data structure supports (e.g. push/pop for a stack) independent of *how* they are implemented.

**Time complexity** counts basic operations as a function of input size n; **space complexity** counts extra memory. We compare growth rates using asymptotic notation:
- **Big-O, O(g(n))** — upper bound: f(n) ≤ c·g(n) for all n ≥ n₀.
- **Omega, Ω(g(n))** — lower bound.
- **Theta, Θ(g(n))** — tight bound (both O and Ω).

Common classes in increasing order: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2ⁿ) < O(n!).

**Best/worst/average case**: linear search is O(1) best (key at the front), O(n) worst. Quick sort is O(n log n) average but O(n²) worst.

## Recurrences
Divide-and-conquer algorithms give recurrences such as T(n) = 2T(n/2) + n (merge sort). The **Master theorem** solves T(n) = aT(n/b) + f(n):
1. If f(n) = O(n^(log_b a − ε)), then T(n) = Θ(n^(log_b a)).
2. If f(n) = Θ(n^(log_b a)), then T(n) = Θ(n^(log_b a) · log n).
3. If f(n) = Ω(n^(log_b a + ε)) and the regularity condition holds, then T(n) = Θ(f(n)).
Merge sort: a = 2, b = 2, f(n) = n = n^(log₂2) → case 2 → Θ(n log n). Binary search: T(n) = T(n/2) + 1 → Θ(log n).`,
      },
      {
        number: 2,
        title: 'Linked Lists, Stacks and Queues',
        hours: 10,
        description: 'Linear dynamic structures and their applications.',
        topics: ['Singly, doubly and circular linked lists', 'Insertion, deletion and traversal', 'Stack ADT (array and linked implementation)', 'Infix to postfix conversion and evaluation', 'Queue, circular queue and deque', 'Priority queues'],
        notes: `## Linked lists
A **linked list** is a chain of nodes; each node stores data and a pointer to the next node. Unlike arrays it grows dynamically and supports O(1) insertion/deletion at a known position, but has no random access (finding the k-th element is O(k)).
- **Singly linked**: next pointer only. Insert at head: newNode->next = head; head = newNode — O(1).
- **Doubly linked**: next and prev pointers, allowing backward traversal and O(1) deletion of a given node.
- **Circular**: the last node points back to the first; useful for round-robin scheduling.

## Stacks — LIFO
Operations push, pop, peek, isEmpty — all O(1). Overflow occurs when pushing onto a full array stack; underflow when popping an empty one. Applications: function calls (call stack), undo, parenthesis matching, **infix to postfix conversion** and **postfix evaluation**.

Infix → postfix algorithm: scan left to right; operands go to the output; '(' is pushed; on ')' pop until '('; for an operator, pop operators of higher or equal precedence (respecting associativity) then push it; finally pop the rest. Example: A + B * C → A B C * +.

Postfix evaluation: push operands; on an operator pop two operands, apply it and push the result.

## Queues — FIFO
enqueue at the rear, dequeue from the front. A linear array queue wastes space after dequeues; a **circular queue** reuses it with rear = (rear + 1) % size. A **deque** allows insertion/deletion at both ends. A **priority queue** dequeues the highest-priority element first — efficiently implemented with a binary heap.`,
      },
      {
        number: 3,
        title: 'Trees and Heaps',
        hours: 11,
        description: 'Hierarchical structures: binary trees, search trees, balanced trees and heaps.',
        topics: ['Tree terminology', 'Binary tree representation and traversals', 'Binary search trees', 'AVL trees and rotations', 'Binary heaps and heap sort', 'Introduction to B-trees'],
        notes: `## Binary trees
A **binary tree** node has at most two children. Terms: root, leaf, height (longest root-to-leaf path), depth, degree. A full binary tree of height h has at most 2^(h+1) − 1 nodes. A **complete** binary tree fills every level except possibly the last, which is filled left to right — it can be stored in an array (children of index i at 2i+1 and 2i+2).

Traversals: **preorder** (root, left, right), **inorder** (left, root, right), **postorder** (left, right, root) and **level order** (BFS with a queue). Inorder traversal of a BST gives keys in sorted order.

## Binary search trees (BST)
Every key in the left subtree < node key < every key in the right subtree. Search, insert and delete cost O(h): O(log n) when balanced but O(n) for a skewed tree (e.g. inserting sorted keys). Deleting a node with two children replaces it with its inorder successor (minimum of the right subtree).

## AVL trees
An AVL tree keeps every node's **balance factor** = height(left) − height(right) in {−1, 0, +1}. After insertion, imbalance is fixed by rotations: LL → single right rotation, RR → single left rotation, LR → left then right, RL → right then left. Height stays O(log n).

## Heaps
A **max-heap** is a complete binary tree where each parent ≥ its children. Insert: add at the end and sift up — O(log n). Extract-max: move the last element to the root and sift down — O(log n). Build-heap from an array is O(n). **Heap sort** builds a max-heap then repeatedly extracts the maximum — O(n log n), in place, not stable.

**B-trees** are balanced multi-way search trees used by databases and file systems to minimise disk reads.`,
      },
      {
        number: 4,
        title: 'Graphs',
        hours: 10,
        description: 'Graph representations, traversals and classic graph algorithms.',
        topics: ['Graph terminology', 'Adjacency matrix and adjacency list', 'Breadth-first and depth-first search', 'Minimum spanning trees: Prim and Kruskal', "Shortest paths: Dijkstra's algorithm", 'Topological sorting'],
        notes: `## Representations
A graph G = (V, E) may be directed or undirected, weighted or unweighted.
- **Adjacency matrix**: V × V array — O(V²) space, O(1) edge lookup; good for dense graphs.
- **Adjacency list**: a list of neighbours per vertex — O(V + E) space; good for sparse graphs.

## Traversals
- **BFS** uses a queue and visits vertices level by level; it finds shortest paths (fewest edges) in unweighted graphs. O(V + E).
- **DFS** uses recursion/a stack and goes as deep as possible before backtracking; used for cycle detection, connected components and topological sort. O(V + E).

## Minimum spanning tree (MST)
A spanning tree of a connected weighted graph with minimum total weight (V − 1 edges).
- **Kruskal**: sort edges by weight; add an edge if it does not form a cycle (checked with union-find). O(E log E).
- **Prim**: grow the tree from a start vertex, always adding the cheapest edge leaving the tree (priority queue). O(E log V).

## Shortest paths
**Dijkstra's algorithm** (non-negative weights): set dist[source] = 0 and others ∞; repeatedly pick the unvisited vertex u with the smallest dist and **relax** each edge (u, v): if dist[u] + w(u, v) < dist[v], update dist[v]. With a binary heap it runs in O((V + E) log V). Negative edges need Bellman-Ford.

## Topological sort
A linear order of a DAG's vertices such that every edge u → v has u before v — used for task scheduling and course prerequisites. Kahn's algorithm repeatedly removes vertices with in-degree 0; alternatively, order vertices by decreasing DFS finish time.`,
      },
      {
        number: 5,
        title: 'Sorting, Searching and Hashing',
        hours: 9,
        description: 'Efficient sorting algorithms and constant-time lookup with hashing.',
        topics: ['Merge sort', 'Quick sort and partitioning', 'Counting and radix sort', 'Stability and in-place sorting', 'Hash functions', 'Collision resolution: chaining and open addressing'],
        notes: `## Divide-and-conquer sorting
- **Merge sort**: split the array in halves, sort each recursively, merge the two sorted halves. Always O(n log n); stable; needs O(n) extra space.
- **Quick sort**: choose a pivot, **partition** so smaller elements are left and larger right, then sort both parts. Average O(n log n), worst O(n²) (already sorted input with a first-element pivot); in place; not stable. A random or median-of-three pivot makes the worst case unlikely.

Any comparison-based sort needs Ω(n log n) comparisons in the worst case.

## Linear-time sorting
- **Counting sort**: count occurrences of each key in a small range k — O(n + k), stable.
- **Radix sort**: sort digit by digit using a stable sort — O(d·(n + k)).

A sort is **stable** if equal keys keep their original relative order; it is **in place** if it uses O(1) extra memory.

## Hashing
A **hash table** maps keys to array slots using a hash function h(k) — e.g. the division method h(k) = k mod m with m a prime. Average search, insert and delete are O(1).

A **collision** happens when two keys hash to the same slot:
- **Separate chaining**: each slot holds a linked list of keys.
- **Open addressing**: probe for another empty slot — **linear probing** h(k, i) = (h(k) + i) mod m (suffers primary clustering), **quadratic probing** (h(k) + c₁i + c₂i²) mod m, **double hashing** (h₁(k) + i·h₂(k)) mod m.

The **load factor** α = n / m; performance degrades as α grows, so tables are resized (rehashed) when α passes a threshold (e.g. 0.75).`,
      },
    ],
    textbooks: [
      { title: 'Introduction to Algorithms', authors: 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein', publisher: 'MIT Press', edition: '4th', year: 2022, kind: 'TEXTBOOK' },
      { title: 'Fundamentals of Data Structures in C', authors: 'Ellis Horowitz, Sartaj Sahni, Susan Anderson-Freed', publisher: 'Universities Press', edition: '2nd', kind: 'TEXTBOOK' },
      { title: 'Data Structures and Algorithm Analysis in C', authors: 'Mark Allen Weiss', publisher: 'Pearson', edition: '2nd', kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — Data Structures and Algorithms Design (IIT Kanpur)',
        url: 'https://nptel.ac.in/courses/106104697',
        description: 'NPTEL course by Prof. Nitin Saxena covering arrays, trees, heaps, graphs, dynamic programming and divide-and-conquer.',
      },
    ],
    questionBank: `## CS201 Question bank

### Short answer (2 marks)
1. Define Big-O, Omega and Theta notation.
2. Convert A + B * (C - D) / E to postfix.
3. What is the difference between a complete and a full binary tree?
4. What is the balance factor of an AVL tree node?
5. When is quick sort's worst case O(n²)?
6. Define load factor of a hash table.

### Long answer (10 marks)
1. Solve T(n) = 2T(n/2) + n using the Master theorem and explain each case of the theorem.
2. Write algorithms to insert and delete a node in a doubly linked list.
3. Construct an AVL tree by inserting 10, 20, 30, 25, 28, 27 and show each rotation.
4. Apply Dijkstra's algorithm to a 6-vertex graph of your choice and show the distance table after each step.
5. Compare Prim's and Kruskal's algorithms with an example.
6. Insert 23, 43, 13, 27 into a hash table of size 10 using linear probing and quadratic probing.`,
    assignment: {
      title: 'Assignment 1 — Stacks and expression conversion',
      moduleNumber: 2,
      maxMarks: 20,
      description:
        'Explain the stack ADT and its array implementation. Convert the infix expression (A + B) * (C - D) / E to postfix step by step using a stack, then evaluate the postfix form for A=6, B=2, C=8, D=3, E=4.',
      instructions: 'Show the stack contents after each symbol in a table. State the time complexity of the conversion.',
      sampleAnswers: [
        'A stack is a LIFO ADT with push, pop, peek and isEmpty, each O(1); an array implementation keeps a top index, push increments top (overflow if top == size-1) and pop decrements it (underflow if top == -1). Conversion of (A + B) * (C - D) / E: push ( ; A to output; push +; B to output; on ) pop + -> AB+; * pushed; ( pushed; C out; - pushed; D out; ) pops - -> AB+CD-; / has equal precedence with * so * is popped then / pushed; E out; end pops / . Postfix: AB+CD-*E/. Evaluation: 6 2 + = 8; 8 3 - = 5; 8 * 5 = 40; 40 / 4 = 10. The algorithm scans each symbol once so it is O(n).',
        'Stack is last in first out. Postfix is AB+CD-*E/ and answer is 10.',
      ],
    },
  },

  // ---------------------------------------------------------------- CS301
  {
    code: 'CS301',
    description:
      'Database design and management: ER modelling, the relational model and algebra, SQL, normalization, transactions, concurrency control and recovery.',
    modules: [
      {
        number: 1,
        title: 'Introduction and the Entity-Relationship Model',
        hours: 8,
        description: 'Why DBMSs exist and how to model data conceptually.',
        topics: ['File system vs DBMS', 'Three-schema architecture', 'Data independence', 'Entities, attributes and relationships', 'Keys: super, candidate, primary, foreign', 'Cardinality and participation', 'Weak entities, generalization and specialization'],
        notes: `## Why a DBMS?
File-based systems suffer from data redundancy and inconsistency, difficult access, integrity and atomicity problems, concurrent-access anomalies and weak security. A **DBMS** provides a shared, consistent store with a query language, transactions and access control.

**Three-schema architecture**: the *external* level (user views), the *conceptual* level (the logical schema of the whole database) and the *internal* level (physical storage). **Logical data independence** — the conceptual schema can change without changing external views; **physical data independence** — storage can change without changing the conceptual schema.

## The ER model
- **Entity** — a real-world object (Student); **entity set** — all students.
- **Attributes** — simple vs composite (name → first, last), single vs multivalued (phone numbers, double ellipse), derived (age from DOB, dashed ellipse), key attributes (underlined).
- **Relationship** — an association between entities (Student *enrolls in* Course), drawn as a diamond.
- **Cardinality ratios**: 1:1, 1:N, M:N. **Participation**: total (double line — every entity participates) or partial.
- **Weak entity** — has no key of its own and depends on an owner entity through an identifying relationship (double rectangle), e.g. Dependent of Employee.
- **Generalization/specialization** — ISA hierarchies (Person → Student, Faculty).

## Keys
**Super key** — any attribute set that uniquely identifies a tuple; **candidate key** — a minimal super key; **primary key** — the chosen candidate key; **foreign key** — an attribute referencing another relation's primary key.`,
      },
      {
        number: 2,
        title: 'Relational Model and Relational Algebra',
        hours: 8,
        description: 'The formal foundation of relational databases.',
        topics: ['Relations, tuples, domains', 'Integrity constraints', 'Mapping ER diagrams to relations', 'Selection, projection, union, set difference, Cartesian product', 'Joins: theta, natural, outer', 'Division', 'Tuple relational calculus'],
        notes: `## Relational model
A **relation** is a table; each row is a **tuple**, each column an **attribute** with a **domain** of atomic values. The **degree** is the number of attributes; the **cardinality** is the number of tuples.

Integrity constraints: **domain** constraints, **key** constraints (no duplicate keys), **entity integrity** (primary key cannot be NULL) and **referential integrity** (a foreign key value must exist in the referenced table or be NULL).

**ER to relational mapping**: each strong entity → a table; a weak entity → a table whose key includes the owner's key; 1:N relationship → foreign key on the N side; M:N relationship → a separate table with both keys; multivalued attribute → a separate table.

## Relational algebra (procedural)
- **Selection σ** picks rows: σ cgpa>8 (Student).
- **Projection π** picks columns and removes duplicates: π name (Student).
- **Union ∪, intersection ∩, difference −** — need union-compatible relations.
- **Cartesian product ×** pairs every tuple of R with every tuple of S.
- **Join ⋈** = selection on a product. A **natural join** equates common attributes and keeps one copy. **Outer joins** (left, right, full) keep unmatched tuples, padding with NULLs.
- **Rename ρ**.
- **Division ÷** answers "for all" queries — students who registered for *all* courses offered by CSE.

**Tuple relational calculus** is declarative: { t | t ∈ Student ∧ t.cgpa > 8 }.`,
      },
      {
        number: 3,
        title: 'Structured Query Language (SQL)',
        hours: 10,
        description: 'Defining, querying and modifying relational data with SQL.',
        topics: ['DDL: CREATE, ALTER, DROP and constraints', 'DML: INSERT, UPDATE, DELETE', 'SELECT with WHERE, ORDER BY', 'Aggregate functions, GROUP BY, HAVING', 'Joins in SQL', 'Nested and correlated subqueries', 'Views, indexes and triggers'],
        notes: `## SQL basics
**DDL**: \`CREATE TABLE student (roll INT PRIMARY KEY, name VARCHAR(50) NOT NULL, dept_id INT REFERENCES department(id), cgpa DECIMAL(3,2) CHECK (cgpa BETWEEN 0 AND 10));\` ALTER TABLE adds/changes columns; DROP TABLE removes a table; TRUNCATE removes all rows.

**DML**: INSERT INTO … VALUES …; UPDATE student SET cgpa = 9 WHERE roll = 1; DELETE FROM student WHERE …

## Queries
Logical order of evaluation: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.
- Aggregates: COUNT, SUM, AVG, MIN, MAX. **WHERE** filters rows *before* grouping; **HAVING** filters groups *after* aggregation.
  Example — departments with average CGPA above 8: \`SELECT dept_id, AVG(cgpa) FROM student GROUP BY dept_id HAVING AVG(cgpa) > 8;\`
- Pattern matching: LIKE 'A%' (starts with A), '_' matches one character. NULL is tested with IS NULL, never = NULL.

## Joins
INNER JOIN returns matching rows; LEFT/RIGHT/FULL OUTER JOIN also keep unmatched rows; CROSS JOIN is a Cartesian product; a SELF JOIN joins a table to itself (employee–manager).

## Subqueries
A **nested subquery** runs once (IN, NOT IN, ANY, ALL); a **correlated subquery** references the outer query and runs per outer row, e.g. students whose CGPA exceeds their department average. EXISTS tests whether a subquery returns any row.

## Views, indexes, triggers
A **view** is a stored query (virtual table) used for security and simplicity. An **index** (usually a B+ tree) speeds up searches at the cost of slower writes. A **trigger** runs automatically BEFORE/AFTER INSERT, UPDATE or DELETE — e.g. to write an audit log.`,
      },
      {
        number: 4,
        title: 'Functional Dependencies and Normalization',
        hours: 10,
        description: 'Designing relations that avoid redundancy and anomalies.',
        topics: ['Update, insertion and deletion anomalies', 'Functional dependencies and Armstrong axioms', 'Attribute closure and candidate keys', '1NF, 2NF, 3NF and BCNF', 'Lossless-join and dependency-preserving decomposition', 'Multivalued dependencies and 4NF'],
        notes: `## Why normalize?
Redundant data causes **anomalies**: an *update anomaly* (changing a department's HOD in many rows), an *insertion anomaly* (cannot store a department with no students) and a *deletion anomaly* (deleting the last student loses the department's details).

## Functional dependencies
X → Y means that two tuples agreeing on X must agree on Y. **Armstrong's axioms**: reflexivity (if Y ⊆ X then X → Y), augmentation (X → Y implies XZ → YZ) and transitivity (X → Y and Y → Z imply X → Z). Derived rules: union, decomposition and pseudo-transitivity.

The **closure X⁺** is every attribute determined by X: start with X and repeatedly add the right side of any FD whose left side is already contained. X is a **super key** if X⁺ contains all attributes; a minimal such X is a **candidate key**. Attributes in some candidate key are *prime*.

## Normal forms
- **1NF** — all attribute values are atomic (no repeating groups or lists).
- **2NF** — 1NF and no **partial dependency** (a non-prime attribute depending on part of a composite key).
- **3NF** — 2NF and no **transitive dependency**; formally, for every FD X → A, either X is a super key or A is prime.
- **BCNF** — for every non-trivial FD X → Y, X is a super key. Every BCNF relation is in 3NF, but not vice versa.

## Decomposition
A decomposition of R into R1 and R2 is **lossless** if R1 ∩ R2 → R1 or R1 ∩ R2 → R2 (the common attributes form a key of one part). It is **dependency preserving** if all original FDs can be checked without joining. 3NF decomposition can always be both lossless and dependency preserving; BCNF is always lossless but may lose dependencies.

**4NF** removes non-trivial multivalued dependencies (X →→ Y).`,
      },
      {
        number: 5,
        title: 'Transactions, Concurrency Control and Recovery',
        hours: 9,
        description: 'Keeping data correct under concurrent access and failures.',
        topics: ['ACID properties', 'Transaction states', 'Schedules and conflict serializability', 'Precedence graphs', 'Two-phase locking', 'Timestamp ordering', 'Deadlocks', 'Log-based recovery and checkpoints'],
        notes: `## Transactions
A **transaction** is a logical unit of work (e.g. transferring money). **ACID**:
- **Atomicity** — all or nothing (undo on failure).
- **Consistency** — moves the database from one valid state to another.
- **Isolation** — concurrent transactions do not see each other's partial results.
- **Durability** — committed changes survive crashes (redo from the log).

States: active → partially committed → committed, or active → failed → aborted.

## Serializability
A **schedule** interleaves operations of transactions. It is **serializable** if it is equivalent to some serial schedule. Two operations **conflict** if they belong to different transactions, access the same item and at least one is a write (R-W, W-R, W-W). Build a **precedence graph** with an edge Ti → Tj for each conflict where Ti's operation comes first: the schedule is **conflict serializable** if and only if the graph has no cycle.

Problems without control: lost update, dirty read (reading uncommitted data), unrepeatable read and phantoms.

## Concurrency control
- **Two-phase locking (2PL)**: a growing phase (acquire locks, shared for reads and exclusive for writes) then a shrinking phase (release locks, acquire none). Guarantees conflict serializability. **Strict 2PL** holds exclusive locks until commit, avoiding cascading rollbacks.
- **Timestamp ordering**: each transaction gets a timestamp; conflicting operations must execute in timestamp order, otherwise the transaction is rolled back.
- **Deadlock**: a cycle in the wait-for graph. Handled by prevention (wait-die, wound-wait), detection and victim rollback, or timeouts.

## Recovery
The **write-ahead log** records [T, X, old value, new value] before the data changes. After a crash: **redo** committed transactions and **undo** uncommitted ones. **Checkpoints** periodically flush buffers so recovery only scans the log from the last checkpoint.`,
      },
    ],
    textbooks: [
      { title: 'Database System Concepts', authors: 'Abraham Silberschatz, Henry F. Korth, S. Sudarshan', publisher: 'McGraw Hill', edition: '7th', year: 2019, kind: 'TEXTBOOK' },
      { title: 'Fundamentals of Database Systems', authors: 'Ramez Elmasri, Shamkant B. Navathe', publisher: 'Pearson', edition: '7th', year: 2016, kind: 'TEXTBOOK' },
      { title: 'Database Management Systems', authors: 'Raghu Ramakrishnan, Johannes Gehrke', publisher: 'McGraw Hill', edition: '3rd', year: 2003, kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — Data Base Management System (IIT Kharagpur)',
        url: 'https://onlinecourses.nptel.ac.in/noc26_cs39/preview',
        description: 'NPTEL course by Prof. Partha Pratim Das and Prof. Samiran Chattopadhyay: relational model, ER modelling, SQL, normalization and database design. Follows Silberschatz, Korth and Sudarshan.',
      },
    ],
    questionBank: `## CS301 Question bank

### Short answer (2 marks)
1. Distinguish between logical and physical data independence.
2. Define candidate key and foreign key with an example.
3. What is the difference between WHERE and HAVING?
4. State Armstrong's axioms.
5. When is a decomposition lossless?
6. What is a dirty read?

### Long answer (10 marks)
1. Draw an ER diagram for a college (departments, students, courses, faculty, enrollments) and map it to relations.
2. Write SQL for: (a) students with CGPA above their department average, (b) courses with more than 30 enrolments, (c) faculty who teach no course.
3. Given R(A, B, C, D, E) with A → B, BC → D, D → E, find the candidate keys and decompose R into BCNF.
4. Explain 2NF, 3NF and BCNF with one example each.
5. Test the schedule r1(X) r2(X) w1(X) w2(X) for conflict serializability using a precedence graph.
6. Explain two-phase locking and show how strict 2PL avoids cascading rollback.`,
    assignment: {
      title: 'Assignment 1 — Normalization case study',
      moduleNumber: 4,
      maxMarks: 25,
      description:
        'A library stores Issue(book_id, title, author, member_id, member_name, issue_date, return_date) with FDs book_id → title, author; member_id → member_name; book_id, member_id, issue_date → return_date. Identify the candidate key, explain the anomalies in this design, and normalize the relation to 3NF and then BCNF. State whether each decomposition is lossless and dependency preserving.',
      instructions: 'Show the attribute closure used to find the key. Present the final relations as a table list with their keys.',
      sampleAnswers: [
        'Closure: {book_id, member_id, issue_date}+ = all attributes, and no proper subset determines return_date, so the candidate key is (book_id, member_id, issue_date). Anomalies: the title/author repeat for every issue (update anomaly), a new book cannot be added until it is issued (insertion anomaly), deleting the only issue of a member loses the member name (deletion anomaly). The relation is in 1NF but not 2NF because title, author depend only on book_id and member_name only on member_id (partial dependencies). Decomposition: Book(book_id, title, author), Member(member_id, member_name), Issue(book_id, member_id, issue_date, return_date). Each relation has its determinant as key, so all are in BCNF (and therefore 3NF). The decomposition is lossless because each common attribute set (book_id, member_id) is a key of Book/Member, and dependency preserving since every FD lies within one relation.',
        'The table has redundancy so we split it into book table and member table. Now it is normalized.',
      ],
    },
  },
];
