# Collaborative Document Locking System

A web-based simulation inspired by Operating System synchronization concepts, demonstrating mutual exclusion, critical sections, and deadlock handling inside a collaborative document editor workspace.

## Live Deployment
Deployed on GitHub Pages Click here and view: https://anusha-b2803.github.io/document-lock-system-OS

## Features

### 1. Mutual Exclusion (Mutex)
- Individual document sections operate as Critical Sections.
- Acquiring a lock grants sole editing access based on active Process profiles.
- Edits are synchronized across workspaces buffers blocking concurrent writes.

### 2. Live Resource Metric counters
- Accurate layout grids monitors how many sections/resources are currently locked versus available securely.

### 3. Labs: Deadlock Tracing and Recovery
- Simulate Deadlock: Drives automated step-through actions locking section matrices into Circular wait loops.
- Solve via Preemption Rollback: Safely releases freeze execution cycles releasing held mutexes back into execution address spaces iteratively.

### 4. Dynamic allocation pools
- Append Section dynamically creating independent resource descriptor lists instantly.

## Technologies Used
- HTML5
- CSS3 (Variables, Grids, Transitions)
- Vanilla JavaScript

***

Made with ❤️ by Anusha
