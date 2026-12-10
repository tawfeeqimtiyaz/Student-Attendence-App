// ============================================
// Information Technology — IT101, IT201, IT301
// ============================================

import type { CourseCurriculum } from './types.js';

export const IT: CourseCurriculum[] = [
  // ---------------------------------------------------------------- IT101
  {
    code: 'IT101',
    description:
      'Foundations of computing: computer organisation and data representation, software and operating systems, problem solving and programming in Python, networks and the Internet, and emerging technologies, security and ethics.',
    modules: [
      {
        number: 1,
        title: 'Computer Fundamentals and Data Representation',
        hours: 7,
        description: 'How a computer is organised and how it stores information.',
        topics: ['Generations of computers', 'Block diagram: input, CPU (ALU, CU, registers), memory, output', 'Memory hierarchy: registers, cache, RAM, ROM, secondary storage', 'Input and output devices', 'Number systems and conversions', 'Character encoding: ASCII and Unicode'],
        notes: `## Organisation of a computer
The **von Neumann architecture** stores both program and data in the same memory. Its units:
- **Input unit** — keyboard, mouse, scanner, microphone.
- **Central processing unit (CPU)** — the **ALU** performs arithmetic and logic operations, the **control unit** fetches, decodes and executes instructions, and **registers** (program counter, instruction register, accumulator) hold the values in use.
- **Memory** — holds programs and data.
- **Output unit** — monitor, printer, speakers.
The CPU repeats the **fetch–decode–execute cycle** driven by the clock (measured in GHz).

Generations: vacuum tubes → transistors → integrated circuits → microprocessors (VLSI) → AI and parallel processing.

## Memory hierarchy
From fastest, smallest and most expensive to slowest, largest and cheapest: **registers → cache (L1/L2/L3) → main memory (RAM) → secondary storage (SSD/HDD) → tertiary storage (tape, optical)**. RAM is volatile (contents are lost without power); ROM is non-volatile and holds firmware such as the BIOS/UEFI. Cache exploits **locality of reference**. Units: 1 byte = 8 bits; KB, MB, GB, TB (powers of 1024 in memory sizes).

## Data representation
Computers use binary. Decimal 13 = 1101 in binary = D in hexadecimal. Negative integers use 2's complement; real numbers use IEEE 754 floating point. Text is encoded as numbers: **ASCII** uses 7 bits (128 characters; 'A' = 65, 'a' = 97); **Unicode** (UTF-8, UTF-16) covers all the world's scripts — UTF-8 is variable-length (1–4 bytes) and backward compatible with ASCII. Images are grids of pixels (RGB values) and sound is sampled amplitude values.`,
      },
      {
        number: 2,
        title: 'Software and Operating Systems',
        hours: 7,
        description: 'Kinds of software and the role of the operating system.',
        topics: ['System software vs application software', 'Compilers, interpreters, assemblers, linkers and loaders', 'Functions of an operating system', 'Process and memory management basics', 'File systems', 'Types of operating systems', 'Open-source and proprietary software'],
        notes: `## Software
**System software** manages the hardware and provides a platform: operating systems, device drivers and utilities (antivirus, disk cleanup). **Application software** serves the user's tasks: word processors, browsers, spreadsheets, apps.

Language translators:
- **Assembler** — assembly language → machine code.
- **Compiler** — translates the whole program before execution (C, C++); reports all errors at once; produces a fast executable.
- **Interpreter** — translates and executes line by line (Python, JavaScript); easier to debug; slower.
- **Linker** combines object files and libraries; **loader** places the program in memory.

## Operating system
The OS is the interface between the user and the hardware and the manager of resources:
- **Process management** — creating, scheduling (e.g. round robin, priority) and terminating processes; a process is a program in execution.
- **Memory management** — allocation, protection and **virtual memory** (paging lets programs larger than RAM run).
- **File management** — organising files and directories, access permissions (FAT32, NTFS, ext4).
- **Device management** — via drivers and buffering.
- **Security and the user interface** — CLI (command line) or GUI.

Types: batch, multiprogramming, **time-sharing (multitasking)**, multiprocessing, distributed, **real-time** (hard and soft — e.g. airbag controllers) and mobile OSs. Examples: Windows, Linux, macOS, Android, iOS.

**Open-source software** (Linux, LibreOffice) publishes its source code under licences such as the GPL; **proprietary software** restricts access to the source.`,
      },
      {
        number: 3,
        title: 'Problem Solving and Programming with Python',
        hours: 11,
        description: 'Algorithmic thinking and the fundamentals of Python.',
        topics: ['Algorithms and flowcharts', 'Python: variables, data types and operators', 'Input and output', 'Conditional statements', 'Loops: for and while', 'Functions', 'Lists, tuples, dictionaries and strings'],
        notes: `## Problem solving
Understand the problem → identify inputs and outputs → design an algorithm (pseudocode or flowchart) → code → test with normal, boundary and invalid inputs → refine. Decomposition (breaking problems into parts), pattern recognition and abstraction are core computational-thinking skills.

## Python basics
Python is interpreted, dynamically typed and uses **indentation** to mark blocks.
- Types: int, float, str, bool, plus the collections list, tuple, dict and set. \`type(x)\` shows the type.
- Operators: arithmetic (+ - * / // % **), comparison (== != < >), logical (and, or, not). \`/\` gives a float; \`//\` is floor division.
- I/O: \`name = input("Name: ")\` always returns a string — convert with \`int()\` or \`float()\`; \`print(f"Hello {name}")\` formats output.

## Control flow
\`\`\`python
if marks >= 40:
    print("Pass")
elif marks >= 35:
    print("Grace")
else:
    print("Fail")

for i in range(1, 6):      # 1 to 5
    print(i * i)

while n > 0:
    total += n % 10
    n //= 10
\`\`\`
\`break\` leaves a loop; \`continue\` skips to the next iteration.

## Functions
\`def area(r, pi=3.14159): return pi * r * r\` — parameters can have defaults; functions can return multiple values as a tuple. Variables assigned inside a function are local.

## Collections
- **list** — ordered and mutable: \`nums = [3, 1, 2]; nums.append(5); nums.sort()\`; slicing \`nums[1:3]\`.
- **tuple** — ordered and immutable: \`point = (2, 3)\`.
- **dict** — key–value pairs: \`marks = {"math": 90}; marks["cs"] = 95\`.
- **str** — immutable: \`s.upper()\`, \`s.split()\`, \`len(s)\`.
- List comprehension: \`squares = [x * x for x in range(10) if x % 2 == 0]\`.`,
      },
      {
        number: 4,
        title: 'Computer Networks and the Internet',
        hours: 8,
        description: 'How computers communicate and how the Internet and the Web work.',
        topics: ['Types of networks: PAN, LAN, MAN, WAN', 'Network topologies', 'Network devices', 'OSI and TCP/IP models', 'IP addresses and DNS', 'HTTP, the World Wide Web and email'],
        notes: `## Networks
A computer network connects devices to share resources. By coverage: **PAN** (Bluetooth), **LAN** (a lab or office — Ethernet, Wi-Fi), **MAN** (a city) and **WAN** (countries — the Internet). **Topologies**: bus, star (the most common — central switch; one cable failure affects only one node), ring, mesh (highly reliable) and tree/hybrid.

Devices: **NIC**, **hub** (broadcasts to all ports), **switch** (forwards frames by MAC address), **router** (forwards packets between networks by IP address), **modem**, access point and gateway. Media: twisted pair, coaxial cable, optical fibre (highest bandwidth) and wireless.

## Layered models
- **OSI (7 layers)**: Physical, Data Link, Network, Transport, Session, Presentation, Application.
- **TCP/IP (4 layers)**: Link (network access), Internet (IP), Transport (TCP/UDP), Application (HTTP, DNS, SMTP, FTP).
**TCP** is connection-oriented and reliable (acknowledgements, ordering, retransmission — web, email); **UDP** is connectionless and fast (video calls, DNS, gaming).

## Addressing
An **IPv4** address is 32 bits written as four decimal octets (e.g. 192.168.1.10); **IPv6** uses 128 bits. A **MAC address** is the 48-bit hardware address of a NIC. **DNS** translates domain names (www.example.com) into IP addresses. **DHCP** assigns IP addresses automatically.

## The Web and email
The **World Wide Web** is a system of hyperlinked documents on the Internet. A browser sends an **HTTP request** (GET, POST) to a web server, which returns a response with a status code (200 OK, 404 Not Found, 500 Server Error). **HTTPS** encrypts the traffic with TLS. A **URL** has a protocol, domain, path and query string. Email uses **SMTP** to send and **POP3/IMAP** to retrieve messages.`,
      },
      {
        number: 5,
        title: 'Emerging Technologies, Cyber Security and Ethics',
        hours: 7,
        description: 'Modern computing trends and responsible, secure use of technology.',
        topics: ['Cloud computing basics', 'Internet of Things', 'Artificial intelligence and machine learning', 'Big data and blockchain', 'Cyber threats: malware, phishing, social engineering', 'Safe practices and cryptography basics', 'Cyber ethics and the IT Act 2000'],
        notes: `## Emerging technologies
- **Cloud computing** — on-demand computing resources over the Internet with pay-per-use pricing: IaaS, PaaS and SaaS (e.g. Google Drive, Microsoft 365).
- **Internet of Things (IoT)** — physical devices with sensors and connectivity (smart meters, wearables, smart agriculture).
- **Artificial intelligence (AI)** — systems that perform tasks needing human-like intelligence. **Machine learning** learns patterns from data (supervised, unsupervised, reinforcement); deep learning uses neural networks; generative AI creates text and images.
- **Big data** — data characterised by volume, velocity and variety, processed with distributed tools.
- **Blockchain** — a distributed, tamper-evident ledger of linked blocks (cryptocurrencies, supply chains).

## Cyber security
The **CIA triad**: confidentiality, integrity and availability. Threats:
- **Malware** — viruses (attach to files), worms (self-replicate over networks), trojans (disguised as useful programs), **ransomware** (encrypts data for ransom) and spyware.
- **Phishing** — fake emails or sites that steal credentials; **social engineering** manipulates people.
- Denial-of-service attacks, password attacks and man-in-the-middle attacks on unsecured Wi-Fi.

Good practice: strong, unique passwords and a password manager, **multi-factor authentication**, software updates, backups, antivirus and firewalls, and checking links and sender addresses before clicking.

**Cryptography** basics: symmetric encryption (one shared key, e.g. AES) and asymmetric encryption (public/private key pairs, e.g. RSA — used in HTTPS and digital signatures); hashing (SHA-256) verifies integrity.

## Ethics and law
Respect privacy, intellectual property (copyright, licences — avoid piracy and plagiarism) and digital etiquette; be aware of the digital divide and of bias in AI. In India, the **Information Technology Act, 2000** (amended 2008) gives legal recognition to electronic records and digital signatures and defines cyber offences such as hacking, identity theft (Section 66C) and cheating by impersonation (66D).`,
      },
    ],
    textbooks: [
      { title: 'Introduction to Computers', authors: 'Peter Norton', publisher: 'McGraw Hill Education', kind: 'TEXTBOOK' },
      { title: 'Python Programming: Using Problem Solving Approach', authors: 'Reema Thareja', publisher: 'Oxford University Press', kind: 'TEXTBOOK' },
      { title: 'Computer Fundamentals', authors: 'Pradeep K. Sinha, Priti Sinha', publisher: 'BPB Publications', kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — The Joy of Computing using Python (IIT Ropar)',
        url: 'https://nptel.ac.in/courses/106106182',
        description: 'Beginner-friendly NPTEL course by Prof. Sudarshan Iyengar: programming basics with Scratch, then Python variables, lists and loops through fun projects.',
      },
      {
        title: 'NPTEL — Programming, Data Structures and Algorithms using Python (CMI)',
        url: 'https://nptel.ac.in/courses/106106145',
        description: 'NPTEL course by Prof. Madhavan Mukund: conditionals, loops, functions, sorting, recursion and file handling in Python.',
      },
    ],
    questionBank: `## IT101 Question bank

### Short answer (2 marks)
1. Draw the block diagram of a computer.
2. Why is cache memory faster than RAM, and why is it smaller?
3. Differentiate between a compiler and an interpreter.
4. What is the difference between a list and a tuple in Python?
5. Differentiate between TCP and UDP.
6. What is phishing? How can you recognise a phishing email?

### Long answer (10 marks)
1. Explain the memory hierarchy with a neat diagram and the reasons for each level.
2. Explain the functions of an operating system with examples.
3. Write a Python program that reads marks of n students into a list and prints the average, highest and the number of students above the average.
4. Compare the OSI and TCP/IP models layer by layer.
5. Explain what happens, step by step, when you type a URL in a browser and press Enter.
6. Explain the CIA triad and five safe practices for staying secure online.`,
    assignment: {
      title: 'Assignment 1 — Python problem solving',
      moduleNumber: 3,
      maxMarks: 20,
      description:
        'Write a Python program that reads the names and marks of n students, stores them in a dictionary, and prints: (a) the class average, (b) the topper(s), and (c) a grade for each student (A ≥ 90, B ≥ 75, C ≥ 60, D ≥ 40, F < 40) using a function. Draw a flowchart for the grading function and explain how you tested the program.',
      instructions: 'Attach the .py file or paste the code. Include at least two test cases, one with a tie for the top mark.',
      sampleAnswers: [
        'def grade(m):\n    if m >= 90: return "A"\n    elif m >= 75: return "B"\n    elif m >= 60: return "C"\n    elif m >= 40: return "D"\n    return "F"\n\nn = int(input("Students: "))\nmarks = {}\nfor _ in range(n):\n    name = input("Name: ")\n    marks[name] = float(input("Marks: "))\navg = sum(marks.values()) / n\ntop = max(marks.values())\ntoppers = [s for s, m in marks.items() if m == top]\nprint(f"Average: {avg:.2f}")\nprint("Topper(s):", ", ".join(toppers))\nfor s, m in marks.items():\n    print(s, m, grade(m))\n\nFlowchart: start → read m → m >= 90? A : m >= 75? B : m >= 60? C : m >= 40? D : F → return. Tests: (1) Asha 95, Ravi 72, Meena 38 → average 68.33, topper Asha, grades A, C, F. (2) Tie: Asha 88, Ravi 88 → both listed as toppers. Boundary values 90, 75, 60, 40 were checked to fall in the higher grade.',
        'marks = [50, 60, 70]\nprint(sum(marks)/3)\nThe topper is the one with the most marks.',
      ],
    },
  },

  // ---------------------------------------------------------------- IT201
  {
    code: 'IT201',
    description:
      'Building web applications: HTTP and HTML5, CSS3 and responsive layouts, JavaScript and the DOM, server-side development with Node.js and Express, databases, web security and deployment.',
    modules: [
      {
        number: 1,
        title: 'Web Fundamentals and HTML5',
        hours: 8,
        description: 'How the web works and structuring content with semantic HTML.',
        topics: ['Client-server model', 'HTTP methods, headers and status codes', 'URLs and DNS', 'HTML5 document structure', 'Semantic elements', 'Forms and input validation', 'Tables, media and accessibility'],
        notes: `## How the web works
A browser (client) sends an **HTTP request** to a server, which returns a response. Requests have a method, a URL, headers and an optional body. Methods: **GET** (read, safe and idempotent), **POST** (create), **PUT/PATCH** (replace/update), **DELETE**. Status codes: 2xx success (200 OK, 201 Created), 3xx redirection (301, 304 Not Modified), 4xx client errors (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found), 5xx server errors (500, 503). HTTP is **stateless** — cookies and tokens add state. **HTTPS** = HTTP over TLS.

## HTML5
\`<!DOCTYPE html>\` then \`<html lang="en">\` containing \`<head>\` (meta charset, viewport, title, links to CSS) and \`<body>\`.

**Semantic elements** describe meaning: \`<header>\`, \`<nav>\`, \`<main>\`, \`<section>\`, \`<article>\`, \`<aside>\`, \`<footer>\`, \`<figure>\`. They improve accessibility, SEO and maintainability compared with generic \`<div>\`s. Headings \`<h1>\`–\`<h6>\` form a document outline (one \`<h1>\` per page).

**Forms**: \`<form action="/register" method="post">\` with \`<label for>\` + \`<input id>\` pairs. Input types: text, email, password, number, date, checkbox, radio, file. Built-in validation: \`required\`, \`minlength\`, \`pattern\`, \`min\`/\`max\`. Client-side validation helps users but **must be repeated on the server**.

**Tables** (\`<table>\`, \`<thead>\`, \`<th scope>\`) are for tabular data, never layout. Media: \`<img alt>\` (alt text is essential for screen readers), \`<video controls>\`, \`<audio>\`.

**Accessibility**: semantic markup, labels on every input, sufficient colour contrast, keyboard navigation and ARIA attributes only when native HTML is not enough.`,
      },
      {
        number: 2,
        title: 'CSS3 and Responsive Design',
        hours: 8,
        description: 'Styling, layout and adapting pages to every screen size.',
        topics: ['Selectors and specificity', 'The cascade and inheritance', 'The box model', 'Positioning', 'Flexbox', 'CSS Grid', 'Media queries and mobile-first design', 'CSS variables and transitions'],
        notes: `## Selectors and the cascade
Selectors: type (\`p\`), class (\`.card\`), id (\`#main\`), attribute (\`[type="email"]\`), descendant (\`nav a\`), child (\`ul > li\`), pseudo-classes (\`:hover\`, \`:focus\`, \`:nth-child(2n)\`) and pseudo-elements (\`::before\`).

When rules conflict, the **cascade** decides by origin and importance, then **specificity** — inline styles > ids > classes/attributes/pseudo-classes > elements — then source order (the later rule wins). Some properties (colour, font) are **inherited**.

## Box model
Every element is a box: content + **padding** + **border** + **margin**. With the default \`box-sizing: content-box\`, width covers only the content; \`box-sizing: border-box\` includes padding and border, which makes layouts predictable. Vertical margins between blocks collapse.

**Positioning**: static (default), relative (offset from its normal place), absolute (relative to the nearest positioned ancestor), fixed (relative to the viewport) and sticky.

## Layout
- **Flexbox** (one-dimensional): \`display: flex\`; \`flex-direction\`, \`justify-content\` (main axis), \`align-items\` (cross axis), \`flex-wrap\`, \`gap\`, \`flex: 1\`. Ideal for navbars, toolbars and centring.
- **Grid** (two-dimensional): \`display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem;\` — ideal for page layouts and card galleries; \`grid-template-areas\` names regions.

## Responsive design
Include \`<meta name="viewport" content="width=device-width, initial-scale=1">\`. Use relative units (rem, %, vw), fluid images (\`max-width: 100%\`) and **media queries**: \`@media (min-width: 768px) { … }\`. **Mobile-first** writes base styles for small screens and adds rules for larger ones.

**CSS custom properties** (\`--brand: #2563eb; color: var(--brand)\`) enable theming such as dark mode. Transitions and animations add feedback; respect \`prefers-reduced-motion\`.`,
      },
      {
        number: 3,
        title: 'JavaScript and the DOM',
        hours: 11,
        description: 'Programming the browser: language fundamentals, events and asynchronous code.',
        topics: ['Variables: let, const, var', 'Data types and functions, arrow functions', 'Objects, arrays and destructuring', 'DOM selection and manipulation', 'Events and event delegation', 'Promises, async/await and the event loop', 'Fetch API and JSON'],
        notes: `## Language fundamentals
Use \`const\` by default and \`let\` when reassigning; avoid \`var\` (function-scoped and hoisted). Types: number, string, boolean, null, undefined, bigint, symbol and object. Use **strict equality** \`===\` (no type coercion).

Functions: declarations, expressions and **arrow functions** \`(a, b) => a + b\` (no own \`this\`). **Closures** let inner functions remember variables of their enclosing scope.

Objects and arrays: \`const user = { name: "Asha", age: 20 };\` with **destructuring** \`const { name } = user\` and **spread** \`{ ...user, age: 21 }\`. Array methods: \`map\`, \`filter\`, \`reduce\`, \`find\`, \`some\`, \`forEach\`. Template literals use backticks with \${...} placeholders.

## DOM
The **Document Object Model** is the browser's tree of the page. Select with \`document.querySelector(".card")\` / \`querySelectorAll\`; change content with \`textContent\` (safe) — avoid \`innerHTML\` with user data, because it enables XSS; change styles via \`classList.add/remove/toggle\`; create nodes with \`createElement\` and \`append\`.

## Events
\`button.addEventListener("click", handler)\`. The event object gives \`target\` and \`preventDefault()\` (e.g. to stop a form submitting). Events **bubble** up the tree, so **event delegation** attaches one listener to a parent and checks \`event.target\` — efficient for long or dynamic lists.

## Asynchronous JavaScript
JavaScript is single-threaded; the **event loop** runs callbacks when the call stack is empty (promise callbacks — microtasks — run before timers). A **Promise** represents a future value (pending → fulfilled/rejected). **async/await** makes asynchronous code read sequentially:
\`\`\`js
async function loadCourses() {
  try {
    const res = await fetch("/api/courses");
    if (!res.ok) throw new Error(res.status);
    const courses = await res.json();
    render(courses);
  } catch (err) {
    showError(err);
  }
}
\`\`\`
**JSON** is the standard data format: \`JSON.stringify(obj)\` and \`JSON.parse(text)\`.`,
      },
      {
        number: 4,
        title: 'Server-Side Development with Node.js and Express',
        hours: 10,
        description: 'Building REST APIs and handling authentication on the server.',
        topics: ['Node.js runtime and npm', 'Modules', 'Express routing and middleware', 'REST API design', 'MVC architecture', 'Sessions, cookies and JWT authentication', 'Error handling and validation'],
        notes: `## Node.js
Node.js runs JavaScript on the server using the V8 engine with **non-blocking, event-driven I/O** — well suited to many concurrent network requests. **npm** manages packages listed in \`package.json\`. Modules: CommonJS (\`require\`) or ES modules (\`import\`/\`export\`).

## Express
\`\`\`js
import express from "express";
const app = express();
app.use(express.json());                   // middleware: parse JSON bodies
app.get("/api/courses/:id", async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Not found" });
    res.json(course);
  } catch (err) { next(err); }
});
app.listen(5000);
\`\`\`
**Middleware** functions \`(req, res, next)\` run in order — for logging, parsing, authentication, validation and error handling (an error handler has four parameters).

## REST API design
Resources are nouns in URLs (\`/courses\`, \`/courses/42/materials\`); HTTP methods are the verbs; responses use the right status codes; APIs are stateless; collections support pagination and filtering through query strings; APIs are versioned (\`/api/v1\`).

**MVC**: the model (data and business rules), the view (presentation — or JSON in an API) and the controller (handles requests). Larger APIs add a service layer between controllers and the database.

## Authentication
- **Sessions**: the server stores session data and the client holds a session-id cookie (\`HttpOnly\`, \`Secure\`, \`SameSite\`).
- **JWT (JSON Web Token)**: a signed token (header.payload.signature) sent in the \`Authorization: Bearer\` header; the server verifies the signature without storing state. Use short-lived access tokens with refresh tokens.
- Store passwords only as salted hashes (bcrypt or argon2) — never in plain text.
- Authorisation checks *what* an authenticated user may do (role-based access control).

**Validate** all input on the server (e.g. with Zod or Joi) and return clear 400 errors.`,
      },
      {
        number: 5,
        title: 'Databases, Web Security and Deployment',
        hours: 8,
        description: 'Persisting data, defending against common attacks and shipping to production.',
        topics: ['SQL vs NoSQL databases', 'ORMs and connection pooling', 'OWASP Top 10', 'XSS, SQL injection and CSRF', 'CORS and HTTPS', 'Environment configuration', 'Deployment and CI/CD basics'],
        notes: `## Databases for web apps
**Relational (SQL)** databases — PostgreSQL, MySQL — use tables with schemas, joins and ACID transactions; they suit structured, related data. **NoSQL** — document stores (MongoDB), key-value stores (Redis — caching, sessions), wide-column and graph databases — offer flexible schemas and horizontal scaling. **ORMs** (Prisma, Sequelize) map tables to objects and generate parameterised queries; **connection pools** reuse database connections.

## Web security (OWASP Top 10 highlights)
- **Injection (SQL injection)**: never build queries by string concatenation with user input; use **parameterised queries** or an ORM.
- **Cross-site scripting (XSS)**: an attacker injects script into pages viewed by others. Defend by escaping output (frameworks such as React escape by default), avoiding \`innerHTML\` with untrusted data, and a **Content Security Policy**.
- **Cross-site request forgery (CSRF)**: a malicious site makes the user's browser send an authenticated request. Defend with \`SameSite\` cookies, CSRF tokens, or tokens in headers instead of cookies.
- **Broken access control**: check authorisation on every server route, not just in the UI.
- **Cryptographic failures**: HTTPS everywhere, hashed passwords, no secrets in source code.
- Also: security misconfiguration, vulnerable dependencies (\`npm audit\`), and missing rate limiting on logins.

**CORS** (Cross-Origin Resource Sharing): browsers block cross-origin requests unless the server allows the origin with \`Access-Control-Allow-Origin\`; allow specific origins only, not \`*\` with credentials.

## Deployment
Build the front end into static files served from a CDN; run the API on a server, container or serverless platform. Configure with **environment variables** (database URL, secrets) — never commit \`.env\` files. Use HTTPS, logging and monitoring, and health-check endpoints. **CI/CD** pipelines (e.g. GitHub Actions) run type checks and tests and deploy automatically on merge.`,
      },
    ],
    textbooks: [
      { title: 'HTML and CSS: Design and Build Websites', authors: 'Jon Duckett', publisher: 'Wiley', year: 2011, kind: 'TEXTBOOK' },
      { title: 'JavaScript and jQuery: Interactive Front-End Web Development', authors: 'Jon Duckett', publisher: 'Wiley', year: 2014, kind: 'TEXTBOOK' },
      { title: 'Web Technologies', authors: 'Uttam K. Roy', publisher: 'Oxford University Press', kind: 'TEXTBOOK' },
      { title: 'Web Programming: Building Internet Applications', authors: 'Chris Bates', publisher: 'Wiley', kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — Modern Application Development',
        url: 'https://onlinecourses.nptel.ac.in/noc20_cs52/preview',
        description: 'NPTEL course that takes an application from the desktop to the web, including front-end and back-end development.',
      },
      {
        title: 'MDN Web Docs — Web technology reference',
        url: 'https://developer.mozilla.org/en-US/docs/Web',
        description: 'The standard reference for HTML, CSS, JavaScript and Web APIs, with guides and examples.',
      },
    ],
    questionBank: `## IT201 Question bank

### Short answer (2 marks)
1. Differentiate between GET and POST.
2. What are semantic HTML elements? Give four examples.
3. Explain CSS specificity with an example.
4. What is event delegation?
5. What is middleware in Express?
6. How does a parameterised query prevent SQL injection?

### Long answer (10 marks)
1. Design an accessible student registration form in HTML5 with client-side validation.
2. Build a responsive three-column course-card layout with CSS Grid that collapses to one column on phones.
3. Write JavaScript that fetches a list of courses from an API with async/await, renders them, and handles loading and error states.
4. Design a REST API (routes, methods, status codes) for a course-materials service and implement two routes in Express.
5. Compare session-based and JWT-based authentication.
6. Explain XSS, CSRF and SQL injection with one defence for each.`,
    assignment: {
      title: 'Assignment 1 — Responsive layout with Flexbox and Grid',
      moduleNumber: 2,
      maxMarks: 20,
      description:
        'Build a responsive "course catalogue" page: a header with a navigation bar (Flexbox), and a grid of course cards (CSS Grid) that shows three columns on desktops, two on tablets and one on phones. Each card has a title, code, credits and a button. Explain the box model and how your media queries implement a mobile-first design.',
      instructions: 'Submit the HTML and CSS files (or a single .html file) and a short explanation. Do not use a CSS framework.',
      sampleAnswers: [
        'HTML uses semantic structure: <header><nav class="nav">…</nav></header><main><section class="grid">…<article class="card">…</article></section></main>. CSS: *{box-sizing:border-box} so padding and border are included in widths. .nav{display:flex;justify-content:space-between;align-items:center;gap:1rem}. Mobile-first grid: .grid{display:grid;grid-template-columns:1fr;gap:1rem} @media (min-width:600px){.grid{grid-template-columns:repeat(2,1fr)}} @media (min-width:1000px){.grid{grid-template-columns:repeat(3,1fr)}}. Box model: content, then padding, border and margin; with border-box, a 300px card stays 300px wide regardless of padding. Mobile-first means the base styles target phones and min-width queries progressively add columns, so small devices download and apply the least CSS. I tested at 375, 768 and 1280 px widths.',
        'I used bootstrap grid with col-md-4. It is responsive.',
      ],
    },
  },

  // ---------------------------------------------------------------- IT301
  {
    code: 'IT301',
    description:
      'Cloud computing concepts and practice: service and deployment models, virtualization and containers, cloud architecture and services, distributed storage and data processing, security, management and economics.',
    modules: [
      {
        number: 1,
        title: 'Introduction to Cloud Computing',
        hours: 7,
        description: 'What the cloud is, its service and deployment models, and its trade-offs.',
        topics: ['Evolution: cluster, grid and utility computing', 'NIST definition and five essential characteristics', 'Service models: IaaS, PaaS, SaaS', 'Deployment models: public, private, hybrid, community', 'Benefits and challenges', 'Major providers'],
        notes: `## Definition
NIST: cloud computing is a model for enabling ubiquitous, convenient, **on-demand network access to a shared pool of configurable computing resources** (networks, servers, storage, applications and services) that can be rapidly provisioned and released with minimal management effort or service-provider interaction.

**Five essential characteristics**:
1. On-demand self-service
2. Broad network access
3. Resource pooling (multi-tenancy)
4. Rapid elasticity
5. Measured service (pay per use)

It evolved from cluster computing, grid computing, utility computing, virtualization and service-oriented architecture.

## Service models
| Model | Provider manages | You manage | Examples |
|---|---|---|---|
| **IaaS** | Hardware, virtualization, network | OS, runtime, apps, data | AWS EC2, Azure VMs, Google Compute Engine |
| **PaaS** | + OS and runtime | Apps and data | Google App Engine, Heroku, Azure App Service |
| **SaaS** | Everything | Only your data and settings | Gmail, Microsoft 365, Salesforce |

Newer models: FaaS/serverless (AWS Lambda), containers as a service and database as a service.

## Deployment models
- **Public** — shared infrastructure owned by a provider; cheapest and most scalable.
- **Private** — dedicated to one organisation (on-premises or hosted); more control and compliance.
- **Hybrid** — combines both, e.g. sensitive data on-premises with burst capacity in the public cloud.
- **Community** — shared by organisations with common needs (e.g. government departments).

## Benefits and challenges
Benefits: no up-front capital expense (CapEx → OpEx), elasticity, global reach, high availability and faster innovation. Challenges: security and privacy, compliance and data residency, vendor lock-in, network dependence and latency, and controlling costs.`,
      },
      {
        number: 2,
        title: 'Virtualization and Containers',
        hours: 9,
        description: 'The technology that makes resource pooling possible.',
        topics: ['Virtualization concepts', 'Type 1 and type 2 hypervisors', 'Full, para- and hardware-assisted virtualization', 'Virtualization of CPU, memory, storage and network', 'Live VM migration', 'Containers and Docker', 'Container orchestration with Kubernetes'],
        notes: `## Virtualization
Virtualization creates multiple isolated **virtual machines (VMs)** on one physical host, each with its own OS. A **hypervisor (virtual machine monitor)** allocates and isolates resources.
- **Type 1 (bare-metal)** runs directly on the hardware — VMware ESXi, Microsoft Hyper-V, Xen, KVM; used in data centres.
- **Type 2 (hosted)** runs on a host OS — VirtualBox, VMware Workstation; used on desktops.

Techniques:
- **Full virtualization** — the guest OS is unmodified; sensitive instructions are trapped or binary-translated.
- **Para-virtualization** — the guest OS is modified to make hypercalls to the hypervisor (Xen); lower overhead.
- **Hardware-assisted virtualization** — CPU extensions (Intel VT-x, AMD-V) support virtualization directly.

Resources virtualized: CPU, memory (shadow page tables / nested paging), storage (virtual disks, SAN) and networks (virtual switches, VLANs, software-defined networking).

**Live migration** moves a running VM between hosts with almost no downtime (pre-copying memory pages, then a brief stop-and-copy) — used for maintenance and load balancing.

## Containers
**Containers** package an application with its dependencies and share the host OS kernel (Linux namespaces for isolation, cgroups for resource limits). Compared with VMs they are lighter (megabytes rather than gigabytes), start in seconds, and allow higher density — but isolation is weaker because the kernel is shared.

**Docker**: a Dockerfile defines an **image**; a running instance is a **container**; images are stored in registries (Docker Hub, ECR).

**Kubernetes** orchestrates containers across a cluster: **pods** (one or more containers), **deployments** (desired replicas, rolling updates), **services** (stable networking and load balancing), autoscaling and self-healing (restarting failed containers).`,
      },
      {
        number: 3,
        title: 'Cloud Architecture and Services',
        hours: 9,
        description: 'Designing scalable, highly available systems from cloud services.',
        topics: ['Service-oriented architecture and web services', 'REST APIs', 'Compute, storage and networking services', 'Elasticity, auto-scaling and load balancing', 'Regions and availability zones', 'Microservices and serverless architecture'],
        notes: `## Architectural foundations
**Service-oriented architecture (SOA)** builds systems from loosely coupled services with well-defined interfaces. Web services communicate through SOAP (XML, WSDL) or, more commonly today, **REST** (resources, HTTP methods, JSON). **Microservices** go further: small, independently deployable services, each owning its data, communicating over APIs or message queues.

## Core services (AWS examples, with Azure/GCP equivalents)
- **Compute**: virtual machines (EC2), containers (ECS/EKS), serverless functions (Lambda).
- **Storage**: object storage (S3 — files and backups, highly durable), block storage (EBS — disks for VMs), file storage (EFS).
- **Databases**: managed relational (RDS), NoSQL (DynamoDB), caches (ElastiCache).
- **Networking**: virtual private cloud (VPC) with subnets and security groups, DNS (Route 53), content delivery networks (CloudFront).

## Scalability and availability
- **Vertical scaling** (a bigger machine) has limits; **horizontal scaling** (more machines) needs stateless application servers.
- **Elasticity**: **auto-scaling groups** add or remove instances based on metrics (CPU, queue length, schedules).
- **Load balancers** distribute traffic across healthy instances (round robin, least connections) and perform health checks.
- **Regions** are geographic areas; each contains multiple isolated **availability zones** (data centres). Deploying across zones survives a data-centre failure; across regions survives a regional outage and reduces latency for users.
- Design for failure: redundancy, retries with backoff, and decoupling with queues (SQS) and pub/sub (SNS).

## Serverless
In serverless computing (FaaS), code runs in response to events (an HTTP request, a file upload) and you pay per invocation and execution time; scaling, including scale to zero, is automatic. Trade-offs: cold starts, execution time limits and vendor-specific tooling.`,
      },
      {
        number: 4,
        title: 'Cloud Storage and Big Data Processing',
        hours: 8,
        description: 'Storing and processing data at scale in the cloud.',
        topics: ['Object, block and file storage', 'Distributed file systems: GFS and HDFS', 'Replication and consistency', 'CAP theorem', 'MapReduce programming model', 'Hadoop and Spark ecosystems'],
        notes: `## Storage types
- **Block storage** — raw volumes attached to one VM; low latency; used for databases and OS disks.
- **File storage** — shared hierarchical file systems (NFS) mounted by many machines.
- **Object storage** — objects (data + metadata + a unique key) in flat buckets accessed over HTTP; virtually unlimited scale and very high durability (e.g. 11 nines in S3); ideal for media, backups and data lakes, but objects are replaced rather than edited in place.

## Distributed file systems
The **Google File System (GFS)** and its open-source counterpart **HDFS** store huge files split into large blocks (64/128 MB), each **replicated** (default three copies) on different data nodes and racks. A master (**NameNode**) keeps the metadata; **DataNodes** store the blocks and send heartbeats; failed nodes are re-replicated automatically. They are optimised for high-throughput sequential reads and write-once, read-many workloads.

## Consistency and CAP
Replication raises consistency questions. **Strong consistency**: every read sees the latest write. **Eventual consistency**: replicas converge over time (higher availability). The **CAP theorem**: when a network **partition** occurs, a distributed system must choose between **consistency** and **availability**. CP systems (e.g. HBase) reject some requests; AP systems (e.g. Cassandra, DynamoDB by default) stay available and reconcile later.

## MapReduce
A programming model for processing large datasets in parallel:
1. **Map**: each input split is turned into intermediate (key, value) pairs — word count emits (word, 1).
2. **Shuffle and sort**: pairs are grouped by key and sent to reducers.
3. **Reduce**: values for each key are aggregated — sum the counts.
The framework handles distribution, data locality (moving computation to the data) and fault tolerance (re-running failed tasks). **Apache Spark** keeps intermediate data in memory (RDDs/DataFrames), making iterative jobs such as machine learning much faster than disk-based MapReduce.`,
      },
      {
        number: 5,
        title: 'Cloud Security, Management and Economics',
        hours: 8,
        description: 'Securing cloud workloads, operating them and controlling their cost.',
        topics: ['Shared responsibility model', 'Identity and access management', 'Data protection: encryption and key management', 'Multi-tenancy risks and compliance', 'Service level agreements', 'Monitoring and infrastructure as code', 'Pricing models and cost optimisation', 'Edge and fog computing'],
        notes: `## Shared responsibility
The provider secures the cloud itself (physical data centres, hardware, the hypervisor); the customer secures what they put **in** the cloud (data, identities, OS patching on IaaS, application code and configuration). The customer's share shrinks from IaaS to PaaS to SaaS. Many breaches come from customer misconfiguration, such as publicly readable storage buckets.

## Security controls
- **Identity and access management (IAM)**: users, groups, roles and policies; the **principle of least privilege**; multi-factor authentication; temporary credentials (roles) instead of long-lived keys.
- **Data protection**: encryption at rest (provider-managed or customer-managed keys in a KMS) and in transit (TLS); backups and versioning.
- **Network security**: VPCs, private subnets, security groups and network ACLs, web application firewalls, DDoS protection.
- **Multi-tenancy risks**: data leakage between tenants and side-channel attacks — mitigated by strong isolation.
- **Compliance**: ISO 27001, SOC 2, GDPR; India's Digital Personal Data Protection Act, 2023 governs personal data.

## Management
**SLAs** specify availability (99.9% ≈ 8.76 hours of downtime per year; 99.99% ≈ 52.6 minutes), support and service credits. Monitoring and logging (CloudWatch, Azure Monitor), alerting, and **infrastructure as code** (Terraform, CloudFormation) make environments reproducible and reviewable.

## Economics
Pricing: **on-demand** (pay per second/hour), **reserved/savings plans** (1–3 year commitment for large discounts), **spot/preemptible** instances (spare capacity, very cheap, can be interrupted) and serverless pay-per-request. Optimisation: right-sizing, auto-scaling, shutting down idle resources, storage lifecycle tiers (hot → cool → archive) and cost monitoring with budgets and tags (FinOps).

## Beyond the data centre
**Edge computing** processes data near its source (IoT gateways, CDN edge functions) to reduce latency and bandwidth; **fog computing** adds an intermediate layer between devices and the cloud.`,
      },
    ],
    textbooks: [
      { title: 'Mastering Cloud Computing', authors: 'Rajkumar Buyya, Christian Vecchiola, S. Thamarai Selvi', publisher: 'McGraw Hill Education', year: 2013, kind: 'TEXTBOOK' },
      { title: 'Distributed and Cloud Computing: From Parallel Processing to the Internet of Things', authors: 'Kai Hwang, Geoffrey C. Fox, Jack J. Dongarra', publisher: 'Morgan Kaufmann', year: 2012, kind: 'TEXTBOOK' },
      { title: 'Cloud Computing: Concepts, Technology & Architecture', authors: 'Thomas Erl, Ricardo Puttini, Zaigham Mahmood', publisher: 'Prentice Hall', year: 2013, kind: 'REFERENCE' },
    ],
    links: [
      {
        title: 'NPTEL — Cloud Computing (IIT Kharagpur)',
        url: 'https://nptel.ac.in/courses/106105167',
        description: 'NPTEL 12-week course by Prof. Soumya Kanti Ghosh covering cloud fundamentals, virtualization, service models, cloud storage and security.',
      },
    ],
    questionBank: `## IT301 Question bank

### Short answer (2 marks)
1. List the five essential characteristics of cloud computing (NIST).
2. Differentiate between IaaS, PaaS and SaaS with one example each.
3. Differentiate between type 1 and type 2 hypervisors.
4. What is the difference between a container and a virtual machine?
5. State the CAP theorem.
6. Explain the shared responsibility model in one example.

### Long answer (10 marks)
1. Compare public, private, hybrid and community clouds and recommend one for a university, with justification.
2. Explain full virtualization, para-virtualization and hardware-assisted virtualization.
3. Design a highly available, auto-scaling architecture for a college ERP on a public cloud and draw it.
4. Explain HDFS architecture and how it tolerates failures.
5. Write the map and reduce functions for counting word frequencies and trace them on a small input.
6. Discuss cloud pricing models and five techniques for optimising cloud costs.`,
    assignment: {
      title: 'Assignment 1 — Cloud architecture case study',
      moduleNumber: 3,
      maxMarks: 25,
      description:
        'Your college wants to move its attendance and learning portal to a public cloud. Propose an architecture: choose the service models (IaaS/PaaS/SaaS/serverless) for each component, explain how you achieve high availability (availability zones, load balancing, auto-scaling) and data durability, and describe the security controls under the shared responsibility model. Estimate which pricing models you would use and why.',
      instructions: 'Include a labelled architecture diagram. Keep the write-up to about two pages.',
      sampleAnswers: [
        'Architecture: the React front end is built to static files in object storage behind a CDN (SaaS-like managed service, pay per GB). The Node.js API runs in containers on a managed container platform (PaaS) in two availability zones behind an application load balancer with health checks; an auto-scaling policy keeps CPU near 60% with a minimum of two tasks. PostgreSQL uses a managed database service with a Multi-AZ standby, automated backups and point-in-time recovery. Uploaded study materials go to object storage with versioning and lifecycle rules (cool tier after 90 days). The RAG service runs as a separate container service with its vector store on a persistent volume. Security (customer side of the shared responsibility model): IAM roles with least privilege for each service, secrets in a secrets manager, private subnets for the database, security groups allowing only the API to reach it, TLS everywhere and encryption at rest with KMS keys, plus MFA for administrators. Pricing: a reserved instance/savings plan for the always-on database, on-demand containers for the API baseline, auto-scaling for exam-season peaks, and spot capacity for batch re-indexing jobs.',
        'We will use AWS EC2 for everything because it is scalable and secure. Use a load balancer.',
      ],
    },
  },
];
