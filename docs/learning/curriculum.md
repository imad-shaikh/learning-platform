# Curriculum review — unpublished planning
Reviewed against main 8772763aebdda1ed61760bb979c41a51fa2ea803. This is a structural triage of all 25 source files (metadata, headings, full short articles and opening excerpts of longer material). It is not an independent factual/asset-license audit or user approval. Under the approved-only publication policy, Caching Learn V3 and Experiment V8 are released; other lessons stay unpublished until approved. Preserve original source, IDs, banks, engines and history. Practice consolidation and the following cross-subject plans remain future work.

## Approved curriculum direction (implementation deferred)

Subject → Course → optional Unit → Lesson. Each lesson has one canonical curriculum home; tags and prerequisite relationships are separate and may cross courses or subjects. For example, Mathematics contains Linear Algebra and Probability as separate courses. Record intended placement when planning content; continue using the current topic/manifest schema until a separate approved migration. Do not duplicate lessons, change public routes or reorganize data to implement this plan during authoring. Textbook selection and complete coverage/order review remain a future Curriculum milestone.

## Textbook-led curriculum planning (user direction, 2026-12-14)

Use established undergraduate textbooks and university syllabi to determine coverage, sequencing and prerequisites before drafting a track. Select one primary reference per track and one complementary reference for gap checks. Map conventional topics and subtopics to the existing planned units/lesson IDs, recording source edition, chapter/section references, prerequisites and core/optional/deferred status. Audit both omissions and duplication; explain intentional differences in depth or ordering. Do not assume one textbook covers every relevant modern topic. For applied AI and rapidly changing engineering topics, supplement stable foundations with authoritative current courses, standards and documentation. Keep separate tracks and existing publication approval policy; a curriculum map is not permission to author or publish lessons.

Initial reference shortlist (verified public book/contents pages; not yet a completed coverage audit):

- Data Structures & Algorithms: Cormen et al., Introduction to Algorithms, 4th ed. — https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/
- Linear Algebra: Gilbert Strang, Introduction to Linear Algebra, 6th ed. — https://math.mit.edu/~gs/linearalgebra/ila6/indexila6.html
- Probability: Blitzstein & Hwang, Introduction to Probability, 2nd ed. — https://www.routledge.com/Introduction-to-Probabllity-Second-Editon/Blitzstein-Hwang/p/book/9781138369917
- Operating Systems: Arpaci-Dusseau & Arpaci-Dusseau, Operating Systems: Three Easy Pieces — https://research.cs.wisc.edu/wind/OSTEP/
- System Design / Databases: Designing Data-Intensive Applications, 2nd ed. (advanced reference; supplement with introductory coverage) — https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/

Use a compact coverage table: source chapter/section | concept | prerequisite | Stackwise unit/lesson | core/optional/deferred | gap or rationale. Keep conventional topic names; develop an original lesson organization, explanations, diagrams, worked examples, questions and simulations. Do not reproduce proprietary textbook prose, distinctive presentation, problem sets or figures; check specific licenses and cite sources. Prefer openly accessible references when suitable. Pass only the relevant source sections and approved curriculum task card to routine authors. Review curriculum coverage before bulk authoring; do not interrupt the active caching implementation to redesign navigation or generate content.

## Inventory and proposed disposition
Actions are proposals, not publishing decisions. Rewrite means author from objectives, not edit legacy prose sentence by sentence. Split/consolidate means plan compatibility mapping; archive means retain source outside public learning discovery.

| ID | Legacy source (content/articles/) | Proposal | Rationale / intended successor |
| --- | --- | --- | --- |
| 001 | what-is-artificial-intelligence.md | Consolidate | Broad motivational article with no headings or assessment; use a short scope/orientation section in Applied AI; distinguish AI from ML. |
| 002 | supervised-unsupervised-reinforcement-learning.md | Rewrite | Three paradigms overview; classify tasks by supervision, objective and feedback; avoid reducing RL to labels/penalties. |
| 003 | neural-networks-simplified.md | Split/rewrite | Neuron computation, activations, layers/forward pass; require vectors, dot product and functions. |
| 004 | how-neural-networks-learn.md | Consolidate/split | Training loop, loss and gradient descent overlap 003 and 005; teach loss and optimization before backprop. |
| 005 | backpropagation-simplified.md | Rewrite | Use small computational graph and chain rule; distinguish computing gradients from optimizer updates; require derivatives and forward pass. |
| 006 | transformers-explained-simply.md | Split/rewrite | Tokenization, embeddings, attention, decoder-only generation and softmax; avoid presenting all transformers as autoregressive. |
| 007 | computer-architecture-basics.md | Split/rewrite | Bits/data, memory hierarchy, CPU execution; distinguish processor caches from application caching. Defer broad expansion. |
| 008 | networking-basics.md | Split/rewrite | IP/packets, transport, DNS, ports; verify interface/address terminology and assumptions. |
| 009 | databases-in-system-design.md | Split/rewrite | Separate data model, transactions, indexes, replication, partitioning, distributed tradeoffs; check CAP/ACID claims individually. |
| 010 | common-aws-services.md | Defer/rewrite | Vendor catalog becomes scenario-driven optional applied cloud lesson; validate current docs when authoring. |
| 011 | learn-technical-concepts.md | Archive | Personal study advice, not a subject lesson; potentially separate blog/guide. |
| 012 | linux-command-line.md | Rewrite/defer | Actual file/path and command tasks, process/permission exercises; check OS-specific paths and tools. |
| 013 | how-the-web-works.md | Rewrite | Trace browser request through DNS, transport, TLS/HTTP and rendering; prerequisite for HTTP APIs. |
| 014 | apis-explained.md | Rewrite | HTTP request/response exercise with methods, status and resource model; qualify REST/HTTP conventions. |
| 015 | git-beyond-the-basics.md | Rewrite/defer | Trace a commit graph, branches, merge and rebase with safe local examples. |
| 016 | sql-vs-nosql.md | Consolidate | Integrate into database data-model/tradeoff sequence, not a disconnected binary comparison. |
| 017 | authentication-vs-authorization.md | Rewrite/defer | Evaluate access decisions in a concrete scenario; verify status-code semantics and server checks. |
| 018 | docker-for-beginners.md | Rewrite/defer | Build/run distinction, image layers and container configuration via reproducible example; not immediate priority. |
| 019 | caching-in-system-design.md | Approved redesign | Replace legacy prose with approved reference lesson, not old version. Preserve module and route. |
| 020 | load-balancers-and-horizontal-scaling.md | Rewrite | Use existing verified engine, request traces, overload and availability scenarios; reuse online shop. |
| 021 | queues-and-background-jobs.md | Rewrite | Trace enqueue, processing, ack/retry, idempotency; distinguish data structure queue from distributed queue. |
| 022 | monitoring-logging-debugging-production-systems.md | Rewrite/defer | Diagnose a slow/failing request using a small coherent dataset. |
| 023 | software-engineering-learning-roadmap.md | Archive | Personal/general study planning, not an instructional unit. |
| binary-search-trees | binary-search-trees.md | Split/rewrite | Strong technical source and working engine; break broad operation catalog into ordering/search, insertion, traversals, deletion, shape/complexity. |
| avl-trees | avl-trees.md | Revise/restructure | Preserve verified rotation animation and traces; require BST invariants/height, distinguish insertion and deletion; evaluate multiple smaller learning objectives. |

## Next reference experiences (proposed, not approved)
1. BST foundations (existing engine): learner can determine whether a whole tree satisfies the ordering invariant and trace search. A prerequisite checkpoint checks comparison and tree terminology. Worked tree root 50, left 30, right 70, 30's right 40, 70's left 60. Search 40 visits 50,30,40. Independent fixture root 8, left 3, right 12, 3's right 6, 12's left 10; search 10 visits 8,12,10; search 7 visits 8,3,6 then missing right child. Misconception fixture root 8, left child 3 with right child 9: local parent-child comparison holds but global BST invariant fails. Build assessment before explanation; reuse engine and stable IDs only after review. Scope insertion/deletion/traversal to later lessons rather than cramming everything into first pilot. Preserve legacy question bank; plan semantic mappings and avoid publishing unsupported reference anchors.
2. Linear transformations (new math pilot): prerequisites 2D vectors, coordinate addition/scaling. Outcome: predict transformed basis vectors and calculate transformed vector, explain geometric effect. Worked A=[[2,1],[0,1]], v=(2,1), Av=(5,1); novel B=[[1,0],[1,2]], v=(3,-1), Bv=(3,1). Use original visual grid with learner-controlled prediction; no full Playground or new math framework required for initial design. Verify prerequisite readiness; do not publish until user approves.
3. Load balancing (existing engine): connected online shop traffic scenario; predict round robin, compare active/queued/dropped requests under fixed capacity, explain routing vs processing. Reuse audited engine fixtures in docs/learning/content-audit.md, make explicit time assumptions, distinguish active request proxy from actual least-connections. Scope simple routing before overload/failure. Exact worked and transfer fixtures require independent verification against current engine before prototype.

Suggested order after Caching and Practice review: BST prototype, linear transformations prototype, load balancing prototype. This exercises systems, algorithms and mathematics without broad expansion. Learner feedback can change the order.

## Assessment standards to apply during pilots
- One observable outcome per small instructional unit; design a novel transfer task and solve it before drafting.
- Include an optional prerequisite check, guided example, prediction before reveal, independent answer and misconception-specific feedback. Do not force all interaction types or multiple choice; use typed/selected steps where useful.
- Test a changed input, not recognition of the just-shown answer. Avoid speed-based trivia as evidence of mastery. Delayed recall is optional until review scheduling exists.
- Derive expected results independently, compare to deterministic engine where relevant, and verify every distractor. Keep hints progressively revealing, accessible and nonmandatory where possible.
- Separate educational review from passing technical tests. User approval plus technical verification precede publication. Reuse tested primitives; no custom component per lesson unless it demonstrably helps.

## Curriculum structure
Proposed dependencies, not public links or approved lesson titles:
- DSA: programming basics/complexity → arrays and search → trees and recursion → BST search/insertion → traversal/deletion/height → AVL rotations → AVL deletion.
- Mathematics: vectors → linear combinations/dot product → matrix-vector products and linear transformations → composition/inverses → rank and systems. Probability/statistics/game theory remain separate tracks.
- Systems: client/server + request/response → workload/latency → caching and load balancing (can be learned in either order with foundations) → queues → observability → data replication/partitioning. Reuse connected shop scenario without forcing linear dependencies.
- ML: vectors/functions, derivatives and probability as appropriate → data and evaluation → linear models/loss → gradient descent → neural network forward pass → chain rule/backprop → attention/transformers. Applied AI remains a separate software integration track, with optional model background.

No claim of exhaustive learning-science validation or technical correctness for the 21 unaudited legacy lessons. Do not interpret this inventory as a publishing quota. Next concrete work is an unpublished reference prototype, not mass lesson generation or a new general frontend redesign.
