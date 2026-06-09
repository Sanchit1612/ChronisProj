# Chronis — Product Rationale Document
## Task C, Component 4

---

## Three UX Decisions

### 1. Confidence as a first-class citizen, not a footnote

**Decision:** Every insight and dashboard metric shows a model confidence indicator prominently — not buried in a tooltip or settings screen. High/Medium/Low confidence gets a distinct colour treatment (teal/amber/red) that appears alongside the insight title, not after it.

**Reasoning:** Behavioral data is inherently uncertain. A model that tells a user "you have a peak focus window at 9 AM" without surfacing its certainty creates false confidence. Users who later find the insight doesn't match their experience will distrust the whole system. By making confidence visible and colour-coded, we set honest expectations upfront. A "Low confidence" badge doesn't devalue the insight — it tells the user to treat it as a hypothesis to test, not a diagnosis to act on. This is especially important in a health-adjacent product.

---

### 2. Insight Evidence as a drawer, not a separate page

**Decision:** Clicking an insight opens a slide-in modal rather than navigating to a new route. The modal contains the full evidence, confidence bar, and data-gap warnings without leaving the current context.

**Reasoning:** Insight exploration is an investigative, comparative behaviour. Users often want to open an insight, read the evidence, close it, and immediately compare with the next one. A full page navigation would break this rhythm with load transitions and back-button fatigue. The modal keeps the insights list visible behind the overlay, reinforcing the sense that you're "drilling into" the data rather than "leaving" it. The tradeoff is that deep-linking to a specific insight is harder — we accept that for V1.

---

### 3. Timeline uses pattern-type colour coding, not date-based colour coding

**Decision:** Timeline events are coloured by their behavioral pattern type (peak, shift, stable, decline) rather than by how recent they are or which metric they represent.

**Reasoning:** The timeline's job is to help users understand *what kind of change happened*, not when it happened (the date is already shown). Colour-coding by recency (e.g. fading older events to grey) would suggest that older patterns matter less, which is wrong — a user's March stress peak is highly relevant context for understanding their May recovery. Pattern-type coding lets the user scan the timeline and immediately see the shape of their behavioral arc: decline → shift → shift → peak → stable.

---

## One Tradeoff

### Showing all 6 metrics vs. showing only the "most significant" ones

**What we chose:** Show all 6 metrics on the dashboard (sleep, focus, mood, productivity, social, stress) every time.

**The tradeoff:** Showing everything reduces cognitive focus — a dashboard with 6 numbers is harder to scan than one with 3. An alternative design would surface only the metrics with the highest week-over-week change (i.e. "what moved most this week").

**Why we chose all 6:** In early product stages, we don't yet know which metrics each user cares about most. Hiding metrics algorithmically before users have calibrated the product risks removing a metric they consider most important. Transparency over curation in V1. A future personalisation setting ("surface my top 3") would resolve this tradeoff once we have signal on which metrics users engage with most.

---

## One Feature I Would Prioritise for Launch

### Contextual journaling prompts — "What happened today?"

**The feature:** After the daily behavioral snapshot is recorded, Chronis surfaces a one-question prompt: "Your focus score dropped 18 points today. What was different?" The user can write a short note (1–3 sentences). These notes are stored alongside the metric data and used to build richer evidence for insights over time.

**Why this first:** The biggest weakness of purely sensor/passive behavioral data is that it captures *what happened* but not *why*. Two users can have identical sleep-score drops for completely different reasons (one had a late deadline, one had anxiety). Without any self-report signal, the model's insight quality plateaus quickly. A lightweight, contextual journaling prompt — not an open-ended diary, but a targeted question triggered by a specific anomaly — is the highest-leverage way to improve insight quality while keeping the user experience low-friction. It also gives users a sense of agency: they're not just being observed, they're contributing to their own model.

---

*Submission by: Sanchit Goel — Chronis Internship Assessment, Task C*
