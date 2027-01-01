# TypeScript Rate Limiter

A learning project implementing **Token Bucket** and **Sliding Window** rate limiters in Node 20 + TypeScript, exposed as a framework-agnostic `(req, res, next)` middleware function.

## Setup

```bash
npm install
npm test
npm run typecheck
```

## Milestones

- [ ] **Milestone 1:** In-memory token bucket, single process, with tests
- [ ] **Milestone 2:** Sliding window, same interface, comparative tests
- [ ] **Milestone 3:** Store interface with in-memory implementation
- [ ] **Milestone 4:** Concurrency test (100 concurrent calls vs limit of 10)

## Usage

_To be added as milestones are completed._

## Trade-offs

_To be documented once both algorithms are implemented:_

- **Token Bucket vs. Sliding Window (Bursting):** _TBD_
- **Single-Server vs. Multi-Server:** _TBD_
- **Scaling to 10k Requests/Second:** _TBD_
