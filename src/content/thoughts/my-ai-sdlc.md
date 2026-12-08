---
title: "Agents got me 7x. An AI-SDLC got me 22x."
description: "How I run a team's AI-SDLC: tickets as contracts, parallel agent lanes, fresh agents that re-prove every PR, and a night shift that keeps building while I sleep."
date: 2026-12-07
---

A few months ago my setup was breaking in five places. I had a dozen agent sessions open at once and spent the day switching between them. We still worked in traditional sprints, which were slow and didn't make sense anymore with agents doing most of the building. Every PR body looked different. Nothing verified the agents' work except me. And our Jira tickets weren't written in a way an agent could just pick up and follow.

So I rebuilt it. One agent builds, a different agent checks the work, and a person decides what merges. This is what changed:

| Before | Now |
|---|---|
| A dozen sessions open, switching all day | one coordinator session, and one app for every thread, account and machine |
| Traditional sprints and story points | bets on a 2-week cycle, sized by how long review takes |
| Every PR body different | one PR skill, so every PR reads the same |
| The agent's "done" was the only proof | a fresh agent re-proves every Done-when line, and Jira bounces tickets without evidence |
| Tickets agents couldn't follow | a ticket template with Done when, Must not and one reviewer, enforced by the board |

It worked. My usual month used to be about 15 merged PRs. With agents and no system, my best 30 days reached 97, about 7 times that. With the AI-SDLC running, my best 30 days reached 325 merged PRs, about 22 times, and I stayed above 20 times for most of November. The PRs got bigger too, about 5 times the old median.

<svg viewBox="0 0 720 320" width="100%" id="diag-prs" role="img" aria-label="Line chart of my merged pull requests in a rolling 30-day window, as a multiple of my old median month of 14.5 PRs, August to November 2026. With agents but no system it peaked at 6.7 times, 97 PRs, in early September. After the lanes and independent review went live in mid-October it climbed to a peak of 22.4 times, 325 PRs, in the 30 days to November 11, and ended November at 17.0 times.">
  <style>
    #diag-prs .grid  { stroke: rgba(191, 178, 155, 0.12); stroke-width: 1; }
    #diag-prs .axis  { stroke: rgba(191, 178, 155, 0.45); stroke-width: 1; }
    #diag-prs .tick  { stroke: rgba(191, 178, 155, 0.45); stroke-width: 1; }
    #diag-prs .base  { stroke: rgba(191, 178, 155, 0.55); stroke-width: 1; stroke-dasharray: 3 4; }
    #diag-prs .live  { stroke: var(--accent); stroke-width: 1; stroke-dasharray: 4 4; }
    #diag-prs .area  { fill: rgba(255, 111, 89, 0.10); }
    #diag-prs .line  { fill: none; stroke: var(--accent); stroke-width: 2; }
    #diag-prs .dot   { fill: var(--accent); }
    #diag-prs .tag   { font-family: var(--mono); font-size: 10px; fill: var(--accent); letter-spacing: 0.16em; }
    #diag-prs .tag-d { font-family: var(--mono); font-size: 9.5px; fill: var(--text-dim); letter-spacing: 0.12em; }
    #diag-prs .val   { font-family: var(--display); font-size: 20px; fill: var(--text-bright); letter-spacing: 0.04em; }
    #diag-prs .lab   { font-family: var(--mono); font-size: 10px; fill: var(--text-dim); letter-spacing: 0.14em; }
  </style>
  <text class="tag" x="20" y="20">// MY MERGED PRS, ROLLING 30 DAYS, AS A MULTIPLE OF MY OLD MEDIAN MONTH</text>
  <line class="grid" x1="70" y1="214" x2="700" y2="214"/><text class="lab" x="32" y="218">5×</text><line class="grid" x1="70" y1="168" x2="700" y2="168"/><text class="lab" x="24" y="172">10×</text><line class="grid" x1="70" y1="122" x2="700" y2="122"/><text class="lab" x="24" y="126">15×</text><line class="grid" x1="70" y1="77" x2="700" y2="77"/><text class="lab" x="24" y="81">20×</text>
  <line class="axis" x1="70" y1="260" x2="700" y2="260"/>
  <line class="base" x1="70" y1="251" x2="700" y2="251"/><text class="tag-d" x="700" y="246" text-anchor="end">OLD MEDIAN MONTH = 14.5 PRS</text>
  <line class="live" x1="460" y1="44" x2="460" y2="260"/>
  <text class="tag" x="452" y="110" text-anchor="end">LANES + FRESH REVIEW LIVE →</text>
  <text class="tag-d" x="80" y="150">// AGENTS, NO SYSTEM YET</text>
  <polygon class="area" points="70,260 70.0,244.2 75.2,244.2 80.4,244.2 85.6,244.2 90.8,243.6 96.0,244.8 101.2,246.1 106.4,246.1 111.7,245.5 116.9,242.3 122.1,234.7 127.3,230.3 132.5,224.6 137.7,224.0 142.9,225.9 148.1,220.8 153.3,215.7 158.5,212.0 163.7,203.1 168.9,201.8 174.1,201.8 179.3,201.8 184.5,201.8 189.8,201.8 195.0,203.7 200.2,203.7 205.4,203.7 210.6,206.3 215.8,206.9 221.0,206.9 226.2,206.9 231.4,201.8 236.6,201.8 241.8,198.7 247.0,199.3 252.2,199.3 257.4,199.3 262.6,199.3 267.9,199.3 273.1,202.5 278.3,210.1 283.5,214.5 288.7,220.2 293.9,221.4 299.1,221.4 304.3,225.9 309.5,230.9 314.7,236.6 319.9,246.1 325.1,248.6 330.3,248.6 335.5,248.6 340.7,248.6 346.0,248.6 351.2,248.6 356.4,248.6 361.6,248.6 366.8,248.6 372.0,248.0 377.2,246.7 382.4,246.1 387.6,249.3 392.8,249.3 398.0,254.3 403.2,250.5 408.4,248.0 413.6,242.3 418.8,242.3 424.0,234.1 429.3,234.1 434.5,234.1 439.7,224.6 444.9,215.1 450.1,196.1 455.3,183.5 460.5,173.4 465.7,172.8 470.9,172.8 476.1,160.1 481.3,151.3 486.5,141.1 491.7,134.8 496.9,125.3 502.1,125.3 507.4,125.3 512.6,114.0 517.8,105.7 523.0,105.7 528.2,88.7 533.4,83.0 538.6,83.6 543.8,85.5 549.0,77.9 554.2,69.7 559.4,64.0 564.6,57.1 569.8,57.1 575.0,57.1 580.2,63.4 585.5,62.8 590.7,57.7 595.9,57.7 601.1,54.5 606.3,68.4 611.5,77.3 616.7,88.0 621.9,75.4 627.1,66.6 632.3,68.4 637.5,66.6 642.7,72.2 647.9,78.6 653.1,88.0 658.3,81.7 663.6,76.0 668.8,83.6 674.0,91.2 679.2,87.4 684.4,105.1 689.6,111.4 694.8,108.3 700.0,103.9 700,260"/>
  <polyline class="line" points="70.0,244.2 75.2,244.2 80.4,244.2 85.6,244.2 90.8,243.6 96.0,244.8 101.2,246.1 106.4,246.1 111.7,245.5 116.9,242.3 122.1,234.7 127.3,230.3 132.5,224.6 137.7,224.0 142.9,225.9 148.1,220.8 153.3,215.7 158.5,212.0 163.7,203.1 168.9,201.8 174.1,201.8 179.3,201.8 184.5,201.8 189.8,201.8 195.0,203.7 200.2,203.7 205.4,203.7 210.6,206.3 215.8,206.9 221.0,206.9 226.2,206.9 231.4,201.8 236.6,201.8 241.8,198.7 247.0,199.3 252.2,199.3 257.4,199.3 262.6,199.3 267.9,199.3 273.1,202.5 278.3,210.1 283.5,214.5 288.7,220.2 293.9,221.4 299.1,221.4 304.3,225.9 309.5,230.9 314.7,236.6 319.9,246.1 325.1,248.6 330.3,248.6 335.5,248.6 340.7,248.6 346.0,248.6 351.2,248.6 356.4,248.6 361.6,248.6 366.8,248.6 372.0,248.0 377.2,246.7 382.4,246.1 387.6,249.3 392.8,249.3 398.0,254.3 403.2,250.5 408.4,248.0 413.6,242.3 418.8,242.3 424.0,234.1 429.3,234.1 434.5,234.1 439.7,224.6 444.9,215.1 450.1,196.1 455.3,183.5 460.5,173.4 465.7,172.8 470.9,172.8 476.1,160.1 481.3,151.3 486.5,141.1 491.7,134.8 496.9,125.3 502.1,125.3 507.4,125.3 512.6,114.0 517.8,105.7 523.0,105.7 528.2,88.7 533.4,83.0 538.6,83.6 543.8,85.5 549.0,77.9 554.2,69.7 559.4,64.0 564.6,57.1 569.8,57.1 575.0,57.1 580.2,63.4 585.5,62.8 590.7,57.7 595.9,57.7 601.1,54.5 606.3,68.4 611.5,77.3 616.7,88.0 621.9,75.4 627.1,66.6 632.3,68.4 637.5,66.6 642.7,72.2 647.9,78.6 653.1,88.0 658.3,81.7 663.6,76.0 668.8,83.6 674.0,91.2 679.2,87.4 684.4,105.1 689.6,111.4 694.8,108.3 700.0,103.9"/>
  <circle class="dot" cx="241.8" cy="198.7" r="4"/>
  <text class="val" x="222" y="187">6.7×</text><text class="tag-d" x="222" y="221">97 PRS</text>
  <circle class="dot" cx="601.1" cy="54.5" r="4"/>
  <text class="val" x="450" y="56" text-anchor="end">22.4×</text><text class="tag-d" x="450" y="74" text-anchor="end">325 PRS / 30 DAYS</text>
  <text class="lab" x="66" y="280">AUG</text><line class="tick" x1="70" y1="260" x2="70" y2="265"/><text class="lab" x="227" y="280">SEP</text><line class="tick" x1="231" y1="260" x2="231" y2="265"/><text class="lab" x="384" y="280">OCT</text><line class="tick" x1="388" y1="260" x2="388" y2="265"/><text class="lab" x="545" y="280">NOV</text><line class="tick" x1="549" y1="260" x2="549" y2="265"/><text class="lab" x="700" y="280" text-anchor="end">NOV 30</text><line class="tick" x1="700" y1="260" x2="700" y2="265"/>
  <text class="tag-d" x="20" y="306">// ALL REPOS. OLD MEDIAN = MEDIAN MONTH, JUL 2025 TO JUN 2026</text>
</svg>

Reverts stayed under 1%, same as the year before. On about 4 of 5 tickets, a second agent found something to fix before I looked at the work. And of everything our team closed in that period, 75% was built by a person steering an agent, 16% by an agent alone and 9% by a person alone.

Below is the full setup. My solo setup is [here](/thoughts/how-i-work-with-claude). This one is for a team, where other people have to trust what the agents ship.

## Run the team, not the agents

Most talk about AI coding is one developer and one agent. I lead AI engineering on a team. My job is turning business goals into technical requirements and getting them shipped, with a PM and business stakeholders on one side, engineers with their own tickets on the other, several products at once and deadlines that don't move.

An agent produces a change much faster than a person can judge it. So build time stopped being the thing to plan around, and human attention took its place.

We dropped sprints for bets. A bet is one outcome with a metric, sized for one or two weeks inside a 2-week cycle. The PM brings the business case, I turn it into technical requirements and say what's feasible, and we pick together. When time runs out we cut scope and keep the date. Each product is a label and each bet is an Epic, with bugs and support under one run Epic per product. So every project sits on one board, and I can see whether we really spend 70% on new bets, 20% on bugs and 10% on improving the agents.

We dropped story points too. A ticket is sized by how long it takes a person to judge it, and the week is full when the review hours are full. In Review holds 3 tickets for the whole team, and when it's full, nothing new starts. Every ticket has one named reviewer, never the person who built it.

| Step | Who does it |
|---|---|
| Pick the bet and its metric | the PM and me, together |
| Write the ticket contract | the engineer, with an agent drafting from the repo |
| Build | an agent, one per ticket, usually with a person steering |
| Review and verify | a different agent, sometimes a second model family, then one named person |
| Decide when something is unclear | a person, on a Decision ticket |
| Merge | a person |

## From an idea to a ticket

Work doesn't start as a ticket. It starts as someone's idea, and every step after that has one written artifact, one home and one person who accepts it.

Anyone with an idea writes an intent, usually with Claude's help. It's a Confluence page, and a button creates it from the right template in the right place. The AI team accepts or rejects it on a Decision ticket, and an accepted intent becomes a candidate bet. After that the intent is never rewritten. It's the record of what was asked for, and everything downstream is measured against it.

Sometimes the intent doesn't tell us what the request is really made of. Then one person from the squad sits with whoever does the work today and writes a discovery page next to it: how often it happens, a walkthrough of the last real case, where the data lives and what's wrong with it. The business never has to write one and is never blocked on one.


<svg viewBox="0 0 720 344" width="100%" id="diag-intake" role="img" aria-label="From an idea to a ticket, across three homes. In Confluence, anyone writes an intent, accepted or rejected on a Decision ticket; when the intent isn't enough, a discovery page is written by sitting with whoever does the work. In Jira, the PM writes the PRD into the bet Epic's fields, and the bet is picked at the betting table. In the repo, the engineer writes the spec and plan with an agent, and the PM confirms it covers the PRD. The to-spec skill publishes the spec to Jira as tickets with their contract fields filled, and the tickets go into the run loop: lanes, build, review, merge.">
  <style>
    #diag-intake .box   { fill: rgba(191, 178, 155, 0.04); stroke: rgba(191, 178, 155, 0.45); stroke-width: 1; }
    #diag-intake .focal { fill: rgba(255, 111, 89, 0.08); stroke: var(--accent); stroke-width: 1.2; }
    #diag-intake .opt   { fill: none; stroke: rgba(191, 178, 155, 0.35); stroke-width: 1; stroke-dasharray: 4 4; }
    #diag-intake .lane  { stroke: rgba(191, 178, 155, 0.15); stroke-width: 1; }
    #diag-intake .arrow { stroke: rgba(191, 178, 155, 0.55); stroke-width: 1.2; fill: none; }
    #diag-intake .dash  { stroke: rgba(191, 178, 155, 0.45); stroke-width: 1.2; fill: none; stroke-dasharray: 3 3; }
    #diag-intake .tag   { font-family: var(--mono); font-size: 10px; fill: var(--accent); letter-spacing: 0.16em; }
    #diag-intake .tag-d { font-family: var(--mono); font-size: 10px; fill: var(--text-dim); letter-spacing: 0.16em; }
    #diag-intake .name  { font-family: var(--display); font-size: 19px; fill: var(--text-bright); letter-spacing: 0.04em; }
    #diag-intake .sub   { font-family: var(--mono); font-size: 10.5px; fill: var(--text-dim); }
  </style>
  <defs><marker id="intake-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="rgba(191,178,155,0.7)"/></marker></defs>
  <text class="tag-d" x="20" y="20">// ONE ARTIFACT PER STEP. ONE HOME. ONE PERSON WHO ACCEPTS IT</text>
  <line class="lane" x1="20" y1="132" x2="700" y2="132"/>
  <line class="lane" x1="20" y1="232" x2="700" y2="232"/>
  <text class="tag-d" x="20" y="80">CONFLUENCE</text><text class="sub" x="20" y="96">what + why</text>
  <text class="tag-d" x="20" y="180">JIRA</text><text class="sub" x="20" y="196">bet + state</text>
  <text class="tag-d" x="20" y="280">REPO</text><text class="sub" x="20" y="296">how</text>
  <line class="dash" x1="240" y1="64" x2="258" y2="64" marker-end="url(#intake-a)"/>
  <path class="arrow" d="M 240 104 L 242 104 Q 250 104 250 112 L 250 174 Q 250 182 258 182" marker-end="url(#intake-a)"/>
  <line class="dash" x1="326" y1="124" x2="326" y2="138" marker-end="url(#intake-a)"/>
  <path class="arrow" d="M 392 204 L 394 204 Q 402 204 402 212 L 402 274 Q 402 282 410 282" marker-end="url(#intake-a)"/>
  <path class="arrow" d="M 544 262 L 546 262 Q 554 262 554 254 L 554 190 Q 554 182 562 182" marker-end="url(#intake-a)"/>
  <line class="arrow" x1="630" y1="224" x2="630" y2="238" marker-end="url(#intake-a)"/>
  <rect class="focal" x="108" y="40" width="132" height="84" rx="2"/>
  <text class="tag" x="120" y="60">// ANYONE</text><text class="name" x="120" y="82">INTENT</text>
  <text class="sub" x="120" y="98">accepted on a</text><text class="sub" x="120" y="112">Decision ticket</text>
  <rect class="opt" x="260" y="40" width="132" height="84" rx="2"/>
  <text class="tag-d" x="272" y="60">// IF NEEDED</text><text class="name" x="272" y="82">DISCOVERY</text>
  <text class="sub" x="272" y="98">sit with whoever</text><text class="sub" x="272" y="112">does the work</text>
  <rect class="box" x="260" y="140" width="132" height="84" rx="2"/>
  <text class="tag-d" x="272" y="160">// PM</text><text class="name" x="272" y="182">PRD · BET EPIC</text>
  <text class="sub" x="272" y="198">picked at the</text><text class="sub" x="272" y="212">betting table</text>
  <rect class="box" x="412" y="240" width="132" height="84" rx="2"/>
  <text class="tag-d" x="424" y="260">// ENGINEER</text><text class="name" x="424" y="282">SPEC + PLAN</text>
  <text class="sub" x="424" y="298">PM confirms it</text><text class="sub" x="424" y="312">covers the PRD</text>
  <rect class="focal" x="564" y="140" width="132" height="84" rx="2"/>
  <text class="tag" x="576" y="160">// /TO-SPEC</text><text class="name" x="576" y="182">TICKETS</text>
  <text class="sub" x="576" y="198">contract fields</text><text class="sub" x="576" y="212">from the spec</text>
  <rect class="opt" x="564" y="240" width="132" height="84" rx="2"/>
  <text class="tag-d" x="576" y="260">// NEXT</text><text class="name" x="576" y="282">THE RUN LOOP</text>
  <text class="sub" x="576" y="298">lanes, build,</text><text class="sub" x="576" y="312">review, merge</text>
</svg>


When a bet is picked, the PM writes the PRD straight into the bet's Epic fields: the metric and its baseline, the business rules, the acceptance criteria and what's out of scope. Then the engineer opens the repo and writes the technical spec and plan with an agent, and the PM confirms it covers the PRD.

The last step turns the spec into tickets. We use Matt Pocock's [/to-spec](https://github.com/mattpocock/skills/tree/main/skills/engineering/to-spec) skill and publish straight to Jira. The spec's implementation decisions become the ticket's context pointers, its testing decisions become the Done when, and its out-of-scope becomes the Must not. So by the time a ticket reaches the board, its contract already comes from the spec.

## Tickets are contracts

Docs live in Confluence, status in Jira, and code, specs and tests in the repo next to [`AGENTS.md`](https://agents.md) and `REVIEW.md`. Each thing has one home, and everywhere else gets a link. The repo rules sit in `AGENTS.md` so the repos stay agent-agnostic. Claude, Codex or whatever comes next reads the same rules.

The ticket is the handover. Whoever picks it up, a person or an agent, should need nothing else. Four fields do most of the work.

- **Done when.** Something you can run or grep. "Works correctly" fails. "Running the export writes one file per customer" passes.
- **Must not.** What a wrong fix that looks right would quietly break. Agents optimise for the stated goal, so tell one to "make the gate pass" and it can just narrow the detector until it does.
- **Executor.** Human, agent-assisted or agent.
- **Reviewer.** One named person who isn't the assignee. With a single assignee field, one name means who wanted it, who built it and who vouched for it. That's fine when a person wrote it. With an agent, nobody actually vouched.

So the board enforces the template with three gates. Each one stops the ticket or sends it back instead of showing a warning.

<svg viewBox="0 0 720 340" width="100%" id="diag-gates" role="img" aria-label="The Jira board as one route: To Do, Contract Ready, In Progress, In Review, In QA, Done. Gate 1 refuses the move into Contract Ready unless Done when and Executor are filled. Gate 2 bounces a ticket from Contract Ready back to To Do when the Reviewer is missing or equals the Assignee. Gate 3 bounces a ticket from In Review back to In Progress when no comment starts with Evidence. Decision, Spike and Eval tickets take a shorter route: To Do, In Progress, Done.">
  <style>
    #diag-gates .box   { fill: rgba(255, 111, 89, 0.04); stroke: var(--accent); stroke-width: 1; }
    #diag-gates .side  { fill: rgba(191, 178, 155, 0.04); stroke: rgba(191, 178, 155, 0.25); stroke-width: 1; }
    #diag-gates .tag   { font-family: var(--mono); font-size: 10px; fill: var(--accent); letter-spacing: 0.16em; }
    #diag-gates .tag-d { font-family: var(--mono); font-size: 10px; fill: var(--text-dim); letter-spacing: 0.16em; }
    #diag-gates .name  { font-family: var(--display); font-size: 17px; fill: var(--text-bright); letter-spacing: 0.04em; }
    #diag-gates .sub   { font-family: var(--mono); font-size: 10px; fill: var(--text-dim); }
    #diag-gates .arrow { stroke: rgba(191, 178, 155, 0.5); stroke-width: 1.3; fill: none; }
    #diag-gates .bounce{ stroke: var(--accent); stroke-width: 1.3; fill: none; stroke-dasharray: 4 4; }
    #diag-gates .dot   { fill: var(--accent); }
    #diag-gates .gnum  { font-family: var(--mono); font-size: 10px; fill: var(--main); font-weight: 700; }
  </style>
  <defs>
    <marker id="gates-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="rgba(191,178,155,0.6)"/></marker>
    <marker id="gates-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#FF6F59"/></marker>
  </defs>
  <path class="bounce" d="M 186 112 C 186 72, 70 72, 70 108" marker-end="url(#gates-b)"/>
  <path class="bounce" d="M 418 176 C 418 216, 302 216, 302 180" marker-end="url(#gates-b)"/>
  <line class="arrow" x1="120" y1="144" x2="134" y2="144" marker-end="url(#gates-a)"/>
  <line class="arrow" x1="236" y1="144" x2="250" y2="144" marker-end="url(#gates-a)"/>
  <line class="arrow" x1="352" y1="144" x2="366" y2="144" marker-end="url(#gates-a)"/>
  <line class="arrow" x1="468" y1="144" x2="482" y2="144" marker-end="url(#gates-a)"/>
  <line class="arrow" x1="584" y1="144" x2="598" y2="144" marker-end="url(#gates-a)"/>
  <rect class="side" x="20" y="112" width="100" height="64" rx="2"/>
  <text class="name" x="30" y="140">TO DO</text><text class="sub" x="30" y="160">worth doing?</text>
  <rect class="box" x="136" y="112" width="100" height="64" rx="2"/>
  <text class="name" x="146" y="136">CONTRACT</text><text class="name" x="146" y="154">READY</text><text class="sub" x="146" y="170">handoff-ready?</text>
  <rect class="box" x="252" y="112" width="100" height="64" rx="2"/>
  <text class="name" x="262" y="140">IN PROGRESS</text><text class="sub" x="262" y="160">does it work?</text>
  <rect class="box" x="368" y="112" width="100" height="64" rx="2"/>
  <text class="name" x="378" y="140">IN REVIEW</text><text class="sub" x="378" y="160">is it right?</text>
  <rect class="box" x="484" y="112" width="100" height="64" rx="2"/>
  <text class="name" x="494" y="140">IN QA</text><text class="sub" x="494" y="160">holds live?</text>
  <rect class="side" x="600" y="112" width="100" height="64" rx="2"/>
  <text class="name" x="610" y="140">DONE</text><text class="sub" x="610" y="160">closed</text>
  <circle class="dot" cx="128" cy="144" r="8"/><text class="gnum" x="125" y="148">1</text>
  <circle class="dot" cx="128" cy="82" r="8"/><text class="gnum" x="125" y="86">2</text>
  <circle class="dot" cx="360" cy="205" r="8"/><text class="gnum" x="357" y="209">3</text>
  <text class="tag" x="20" y="40">// ONE ROUTE THROUGH THE BOARD. NO SHORTCUT TRANSITIONS</text>
  <text class="tag" x="20" y="252">// GATE 1 · REFUSE</text>
  <text class="sub" x="20" y="270">Done when or Executor empty</text>
  <text class="sub" x="20" y="286">the ticket can't leave To Do</text>
  <text class="tag" x="256" y="252">// GATE 2 · BOUNCE</text>
  <text class="sub" x="256" y="270">no Reviewer, or Reviewer = Assignee</text>
  <text class="sub" x="256" y="286">back to To Do, with a comment</text>
  <text class="tag" x="492" y="252">// GATE 3 · BOUNCE</text>
  <text class="sub" x="492" y="270">no comment starting "Evidence:"</text>
  <text class="sub" x="492" y="286">back to In Progress</text>
  <text class="tag-d" x="20" y="324">// DECISION · SPIKE · EVAL: TO DO → IN PROGRESS → DONE. NOTHING TO REVIEW OR DEPLOY</text>
</svg>

The gates are dumb on purpose, and that bit us once. Gate 3 only matches the plain text `Evidence:`. Agents that wrote it as a bold heading got their tickets bounced with no visible error, because Jira stores bold as different markup. Now every brief says to start the comment with the plain word.

When an agent hits a call it can't make, it needs somewhere to stop. Without that it guesses, and the guess ends up in a diff nobody reviews as a decision. So an unmade call gets a Decision ticket with the options, the evidence and what must not happen. It can block other tickets, and it closes into a decision page, not a comment thread.

## One coordinator instead of a dozen sessions

The 12 sessions are now one coordinator session. It's a skill I wrote, and its first rule is that it never does the work itself. It plans, launches agents, passes messages and reports to me. If it's about to run tests or read a diff, it hands that to another agent. These days 60% of my agent threads are started by another agent, not by me.

<svg viewBox="0 0 720 496" width="100%" id="diag-orch" role="img" aria-label="The run loop. One: I approve the plan. Two: one build agent per ticket, in its own worktree, on the model the matrix picked, opens a PR. The PR goes to two fresh agents that didn't write it and change nothing: three, a code review in Codex running Sol against the repo's REVIEW.md, and four, a verification agent that uses the repo's verification skill to prove every Done-when line on the real app. Findings go to step five, the same builder thread fixes them, and new agents re-check, up to two rounds before it comes to me. When all checks pass, step six ships: the PR-body skill writes the description, the PR lands stacked or single as planned, and an Evidence comment goes on the ticket. Step seven: I merge and the next ticket in the lane starts. The coordinator never builds, reviews or tests; it dispatches agents, relays findings, moves Jira and watches PRs.">
  <style>
    #diag-orch .box   { fill: rgba(191, 178, 155, 0.04); stroke: rgba(191, 178, 155, 0.45); stroke-width: 1; }
    #diag-orch .me    { fill: none; stroke: rgba(191, 178, 155, 0.45); stroke-width: 1; stroke-dasharray: 4 4; }
    #diag-orch .rev   { fill: rgba(255, 111, 89, 0.07); stroke: rgba(255, 111, 89, 0.7); stroke-width: 1; }
    #diag-orch .zone  { fill: rgba(255, 111, 89, 0.03); stroke: var(--accent); stroke-width: 1; stroke-dasharray: 4 4; }
    #diag-orch .tag   { font-family: var(--mono); font-size: 10px; fill: var(--accent); letter-spacing: 0.16em; }
    #diag-orch .tag-d { font-family: var(--mono); font-size: 10px; fill: var(--text-dim); letter-spacing: 0.16em; }
    #diag-orch .name  { font-family: var(--display); font-size: 19px; fill: var(--text-bright); letter-spacing: 0.04em; }
    #diag-orch .sub   { font-family: var(--mono); font-size: 10.5px; fill: var(--text-dim); }
    #diag-orch .arrow { stroke: rgba(191, 178, 155, 0.55); stroke-width: 1.2; fill: none; }
    #diag-orch .hot   { stroke: var(--accent); stroke-width: 1.2; fill: none; stroke-dasharray: 4 4; }
    #diag-orch .lbl   { font-family: var(--mono); font-size: 9.5px; fill: var(--text-dim); letter-spacing: 0.12em; }
    #diag-orch .mask  { fill: var(--main); }
  </style>
  <defs>
    <marker id="orch-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="rgba(191,178,155,0.7)"/></marker>
    <marker id="orch-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#FF6F59"/></marker>
  </defs>
  <rect class="zone" x="484" y="36" width="216" height="220" rx="2"/>
  <text class="tag" x="484" y="24">// FRESH AGENTS, CHANGE NOTHING</text>
  <line class="arrow" x1="212" y1="96" x2="250" y2="96" marker-end="url(#orch-a)"/>
  <line class="arrow" x1="444" y1="80" x2="494" y2="80" marker-end="url(#orch-a)"/>
  <rect class="mask" x="452" y="60" width="28" height="12"/><text class="lbl" x="466" y="69" text-anchor="middle">PR</text>
  <path class="arrow" d="M 444 120 L 460 120 Q 468 120 468 128 L 468 196 Q 468 204 476 204 L 494 204" marker-end="url(#orch-a)"/>
  <path class="hot" d="M 576 256 L 576 292 Q 576 300 568 300 L 446 300" marker-end="url(#orch-b)"/>
  <rect class="mask" x="472" y="280" width="68" height="12"/><text class="lbl" x="506" y="289" text-anchor="middle">FINDINGS</text>
  <path class="hot" d="M 444 332 L 632 332 Q 640 332 640 324 L 640 258" marker-end="url(#orch-b)"/>
  <rect class="mask" x="466" y="312" width="140" height="12"/><text class="lbl" x="536" y="321" text-anchor="middle">RE-CHECK, NEW AGENTS</text>
  <line class="arrow" x1="672" y1="256" x2="672" y2="390" marker-end="url(#orch-a)"/>
  <rect class="mask" x="600" y="352" width="64" height="12"/><text class="lbl" x="662" y="361" text-anchor="end">ALL PASS</text>
  <line class="arrow" x1="496" y1="444" x2="446" y2="444" marker-end="url(#orch-a)"/>
  <rect class="me" x="20" y="48" width="192" height="96" rx="2"/>
  <text class="tag-d" x="36" y="70">// 01 · ME</text><text class="name" x="36" y="94">APPROVE THE PLAN</text>
  <text class="sub" x="36" y="112">lanes, models, PR shape</text><text class="sub" x="36" y="126">nothing starts before</text>
  <rect class="box" x="252" y="48" width="192" height="96" rx="2"/>
  <text class="tag-d" x="268" y="70">// 02 · PER TICKET</text><text class="name" x="268" y="94">BUILD</text>
  <text class="sub" x="268" y="112">own worktree + port</text><text class="sub" x="268" y="126">model from the matrix</text>
  <rect class="rev" x="496" y="48" width="192" height="96" rx="2"/>
  <text class="tag" x="512" y="70">// 03 · CODEX · SOL</text><text class="name" x="512" y="94">CODE REVIEW</text>
  <text class="sub" x="512" y="112">against the repo's</text><text class="sub" x="512" y="126">REVIEW.md + the spec</text>
  <rect class="rev" x="496" y="156" width="192" height="96" rx="2"/>
  <text class="tag" x="512" y="178">// 04 · VERIFY</text><text class="name" x="512" y="202">VERIFICATION SKILL</text>
  <text class="sub" x="512" y="220">proves every Done-when</text><text class="sub" x="512" y="234">line on the real app</text>
  <rect class="box" x="252" y="268" width="192" height="96" rx="2"/>
  <text class="tag-d" x="268" y="290">// 05 · SAME THREAD</text><text class="name" x="268" y="314">FIX</text>
  <text class="sub" x="268" y="332">builder fixes findings</text><text class="sub" x="268" y="346">max 2 rounds, then me</text>
  <rect class="box" x="496" y="392" width="192" height="100" rx="2"/>
  <text class="tag-d" x="512" y="414">// 06</text><text class="name" x="512" y="438">SHIP</text>
  <text class="sub" x="512" y="456">PR-body skill writes it</text><text class="sub" x="512" y="470">stacked or single PR</text><text class="sub" x="512" y="484">Evidence: on the ticket</text>
  <rect class="me" x="252" y="392" width="192" height="100" rx="2"/>
  <text class="tag-d" x="268" y="414">// 07 · ME</text><text class="name" x="268" y="438">MERGE</text>
  <text class="sub" x="268" y="456">next ticket in the</text><text class="sub" x="268" y="470">lane starts</text>
  <text class="tag-d" x="20" y="292">// THE COORDINATOR</text>
  <text class="sub" x="20" y="312">never builds, reviews</text>
  <text class="sub" x="20" y="326">or tests. It dispatches</text>
  <text class="sub" x="20" y="340">agents, relays findings,</text>
  <text class="sub" x="20" y="354">moves Jira, watches PRs</text>
</svg>

It starts with a plan. A cheap explorer agent lists the files every ticket will touch. Tickets that touch the same files go in one lane and run one after the other. Lanes that share nothing run at the same time, and a ticket that needs another ticket's interface waits until that one merges. The plan also sets the PR shape. Tickets in a lane that build on each other land as stacked PRs, each on top of the one before, and a ticket that stands alone lands as a single PR.

Every ticket also gets its model from a decision matrix, and the brief sets the effort it runs at. Claude is the main builder. Small, exact work gets Haiku or Sonnet, ambiguous, cross-module and backend work gets Opus, and architecture planning and wide codebase changes go to Fable. [Codex](https://openai.com/codex/), running OpenAI's Sol model, does code review, adversarial review and UI refinements.


<svg viewBox="0 0 720 498" width="100%" id="diag-plan" role="img" aria-label="The plan I approve before any agent starts. Lanes: tickets that share files run in order inside one lane and land as stacked PRs, each building on the one before. Lanes with their own files run at the same time and land as single PRs. A decision matrix picks the Claude model that builds each ticket: Haiku for trivial work, Sonnet for small or pattern-following work, Opus for ambiguous, cross-module or self-contained backend work, Fable for architecture and wide codebase changes. I approve it the way I approve a spec: what ships, in what order, who builds each ticket, how it lands as PRs, and what is blocked.">
  <style>
    #diag-plan .chip  { fill: rgba(191, 178, 155, 0.04); stroke: rgba(191, 178, 155, 0.4); stroke-width: 1; }
    #diag-plan .focal { fill: rgba(255, 111, 89, 0.08); stroke: var(--accent); stroke-width: 1.2; }
    #diag-plan .rule  { stroke: rgba(191, 178, 155, 0.2); stroke-width: 1; }
    #diag-plan .arrow { stroke: rgba(191, 178, 155, 0.55); stroke-width: 1.2; fill: none; }
    #diag-plan .tag   { font-family: var(--mono); font-size: 10px; fill: var(--accent); letter-spacing: 0.16em; }
    #diag-plan .tag-d { font-family: var(--mono); font-size: 10px; fill: var(--text-dim); letter-spacing: 0.16em; }
    #diag-plan .name  { font-family: var(--display); font-size: 19px; fill: var(--text-bright); letter-spacing: 0.04em; }
    #diag-plan .sub   { font-family: var(--mono); font-size: 10.5px; fill: var(--text-dim); }
    #diag-plan .cell  { font-family: var(--mono); font-size: 10.5px; fill: var(--text); }
  </style>
  <defs><marker id="plan-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="rgba(191,178,155,0.7)"/></marker></defs>
  <text class="tag-d" x="20" y="20">// LANES: SAME FILES RUN IN ORDER, SEPARATE FILES RUN AT ONCE</text>
  <line class="arrow" x1="336" y1="76" x2="358" y2="76" marker-end="url(#plan-a)"/>
  <line class="arrow" x1="508" y1="76" x2="530" y2="76" marker-end="url(#plan-a)"/>
  <text class="name" x="20" y="66">LANE A</text><text class="sub" x="20" y="82">shared files, in order</text><text class="tag" x="20" y="98">STACKED PRS</text>
  <rect class="chip" x="188" y="52" width="148" height="48" rx="2"/><text class="tag-d" x="200" y="72">T1</text><text class="cell" x="200" y="88">opus</text>
  <rect class="chip" x="360" y="52" width="148" height="48" rx="2"/><text class="tag-d" x="372" y="72">T2 · ON T1</text><text class="cell" x="372" y="88">sonnet</text>
  <rect class="chip" x="532" y="52" width="148" height="48" rx="2"/><text class="tag-d" x="544" y="72">T3 · ON T2</text><text class="cell" x="544" y="88">sonnet</text>
  <text class="name" x="20" y="138">LANE B</text><text class="sub" x="20" y="154">its own files</text><text class="tag-d" x="20" y="170">SINGLE PR</text>
  <rect class="chip" x="188" y="124" width="148" height="48" rx="2"/><text class="tag-d" x="200" y="144">T4</text><text class="cell" x="200" y="160">fable</text>
  <text class="name" x="20" y="210">LANE C</text><text class="sub" x="20" y="226">its own files</text><text class="tag-d" x="20" y="242">SINGLE PR</text>
  <rect class="chip" x="188" y="196" width="148" height="48" rx="2"/><text class="tag-d" x="200" y="216">T5</text><text class="cell" x="200" y="232">haiku</text>
  <text class="tag-d" x="20" y="272">// A, B AND C RUN AT THE SAME TIME. EACH TICKET: OWN WORKTREE, OWN PORT</text>
  <line class="rule" x1="20" y1="288" x2="700" y2="288"/>
  <text class="tag-d" x="20" y="316">// DECISION MATRIX: WHICH MODEL BUILDS EACH TICKET</text>
  <text class="tag-d" x="20" y="340">TICKET</text><text class="tag-d" x="284" y="340">MODEL</text>
  <line class="rule" x1="20" y1="348" x2="460" y2="348"/>
  <text class="cell" x="20" y="368">trivial</text><text class="cell" x="284" y="368">haiku</text>
  <text class="cell" x="20" y="390">small and exact</text><text class="cell" x="284" y="390">sonnet</text>
  <text class="cell" x="20" y="412">multi-file, known pattern</text><text class="cell" x="284" y="412">sonnet</text>
  <text class="cell" x="20" y="434">ambiguous, cross-module</text><text class="cell" x="284" y="434">opus</text>
  <text class="cell" x="20" y="456">self-contained backend</text><text class="cell" x="284" y="456">opus</text>
  <text class="cell" x="20" y="478">architecture, wide changes</text><text class="cell" x="284" y="478">fable</text>
  <rect class="focal" x="500" y="300" width="200" height="186" rx="2"/>
  <text class="tag" x="516" y="322">// ME</text><text class="name" x="516" y="346">APPROVE THE PLAN</text>
  <text class="sub" x="516" y="366">reads like a spec:</text>
  <text class="sub" x="516" y="382">what ships, in what order</text>
  <text class="sub" x="516" y="398">who builds each ticket</text>
  <text class="sub" x="516" y="414">stacked or single PRs</text>
  <text class="sub" x="516" y="430">what's blocked</text>
  <text class="tag-d" x="516" y="474">NOTHING STARTS BEFORE</text>
</svg>


Then it shows me the plan and waits. Approving it is like approving a spec. I read what ships, in what order, who builds each ticket, how it lands as PRs and what's blocked, and nothing starts until I say yes.

Then one agent builds each ticket, in its own [git worktree](https://git-scm.com/docs/git-worktree), on its own dev port, 3000 + 10 × the lane number. The brief carries the whole ticket, so the builder doesn't need Jira. It finishes with a fixed reply, DONE with the PR and the checks it ran, or BLOCKED with options and a recommendation.

When a PR is up, two fresh agents that didn't write the code check it out in their own worktrees, and neither of them changes anything. The first is a code review in Codex, running Sol, against the repo's `REVIEW.md` and the ticket's spec. The human reviewer reads against the same `REVIEW.md`, so the agent and the person look for the same things. The second runs the repo's verification skill and proves every Done-when line on the real thing, with a real browser and screenshots for UI. We built our verification skills with [create-verification-skill](https://github.com/cursor/plugins/tree/main/pstack/skills/create-verification-skill) from poteto's [pstack](https://github.com/cursor/plugins/tree/main/pstack).

The code review runs on a different model family from the builders on purpose. A builder that checks itself with tests that script the model's behaviour will pass its own tests. Sol attacks the code with adversarial inputs instead, and it found real blockers on every round.

Findings go back to the same builder thread as one numbered list. The re-check is always new agents, never the old reviewers, because the old ones already made up their minds. After 2 rounds the coordinator stops and brings it to me.

When it's clean, the PR body is written by one PR skill, so every PR on the team reads the same way. The PRs land stacked or single, the way the plan said. The coordinator posts one `Evidence:` comment on the ticket, moves it to review and watches the PR for conflicts and failing checks. Then I merge.

On about 4 of 5 tickets, that first review found something to fix. It's a small sample, and I count any re-check as a finding. Still, if I'd trusted the builder's "done", most of those tickets would have reached me with something open.

## What "done" looks like

What reaches a person is a table on the ticket. This is the shape of a real one, with the details changed:

```
Evidence: PR #… (head …). Independent review + Codex re-check: all findings resolved.

| Done when / AC                                 | Proof                                        | Result             |
| Feature off = today's behaviour                | same inputs run on the branch and on main    | PASS               |
| New setting is editable by engineers only      | browser run on test data, with screenshots   | PASS               |
| The running version still reads the new data   | ran the old build against new records        | PASS               |
| Full test suites                               | all green, typecheck clean                   | PASS               |
| Merged                                         | the owner merges                             | NOT PROVABLE HERE  |
```

I like that last row. An agent that writes "not provable here" is worth more than one that marks everything green.

Outside the orchestrated runs, a [Claude Code hook](https://code.claude.com/docs/en/hooks) does the same job. When a session opens a PR, the hook tells it to check every Done-when line on the real thing, run every repo check, post one comment and move the ticket. Inside a run, a marker file tells the hook to stand down, so the independent reviewer is the only one verifying.

93% of the build tickets we closed carry an evidence comment. Jira can check that the comment exists. It can't check that the evidence is true. The gate catches forgetting. The independent reviewer is there for the rest, and it's an agent too, which is why a person still reviews.

## What I still review

I don't read every line anymore. What reaches me is the evidence table, the findings and how each one was fixed, and the diff. I read for the things agents can't judge: risk, product sense, and whether the Done-when lines were the right ones to begin with. The ticket's review burden tells me in advance how long that should take.

This is the part I measure worst. The board can show how long a ticket waits in review, but I don't have a number I trust yet. And the model has one open gap. The reviewer can't be the assignee, so when I build a ticket myself, someone else has to review it, and on a small team that's hard to staff.

## Day shift, night shift

All of this runs in [T3 Code](https://github.com/pingdotgg/t3code), and not only because it's nicer to work in. I picked it because it works as my control plane. I have two Claude accounts and one Codex account connected, and every thread picks its provider and account. From one screen I start and steer threads, review and merge PRs, and see where each Jira ticket stands.

<svg viewBox="0 0 720 388" width="100%" id="diag-machines" role="img" aria-label="T3 Code is the control plane at the top, with two Claude accounts and one Codex account; every thread picks its provider and account, and threads, PRs and Jira status sit on one screen. Under it are three devices. The laptop runs the day shift: the coordinator, plan approvals, decisions, review and merge. A physical, locked-down machine reached over SSH runs the night shift: build lanes, Codex reviews, scheduled routines, eval gates, and Slack alerts turned into a fix by morning. The phone works anywhere, commuting or away: unblock a worker, check status, merge, and pick up where I left off. All of them read and write Jira, Confluence, GitHub and Slack.">
  <style>
    #diag-machines .box   { fill: rgba(191, 178, 155, 0.04); stroke: rgba(191, 178, 155, 0.45); stroke-width: 1; }
    #diag-machines .focal { fill: rgba(255, 111, 89, 0.08); stroke: var(--accent); stroke-width: 1.2; }
    #diag-machines .base  { fill: none; stroke: rgba(191, 178, 155, 0.3); stroke-width: 1; stroke-dasharray: 4 4; }
    #diag-machines .wire  { stroke: rgba(191, 178, 155, 0.5); stroke-width: 1.2; }
    #diag-machines .tag   { font-family: var(--mono); font-size: 10px; fill: var(--accent); letter-spacing: 0.16em; }
    #diag-machines .tag-d { font-family: var(--mono); font-size: 10px; fill: var(--text-dim); letter-spacing: 0.16em; }
    #diag-machines .name  { font-family: var(--display); font-size: 19px; fill: var(--text-bright); letter-spacing: 0.04em; }
    #diag-machines .big   { font-family: var(--display); font-size: 28px; fill: var(--text-bright); letter-spacing: 0.04em; }
    #diag-machines .sub   { font-family: var(--mono); font-size: 10.5px; fill: var(--text-dim); }
  </style>
  <line class="wire" x1="124" y1="112" x2="124" y2="148"/>
  <line class="wire" x1="360" y1="112" x2="360" y2="148"/>
  <line class="wire" x1="596" y1="112" x2="596" y2="148"/>
  <line class="wire" x1="124" y1="276" x2="124" y2="312"/>
  <line class="wire" x1="360" y1="276" x2="360" y2="312"/>
  <line class="wire" x1="596" y1="276" x2="596" y2="312"/>
  <rect class="focal" x="20" y="20" width="680" height="92" rx="2"/>
  <text class="tag" x="36" y="42">// CONTROL PLANE · ONE SCREEN</text><text class="big" x="36" y="72">T3 CODE</text>
  <text class="sub" x="200" y="62">2 Claude accounts + 1 Codex account</text>
  <text class="sub" x="200" y="78">every thread picks its provider and account</text>
  <text class="sub" x="200" y="94">threads, PRs and Jira status together</text>
  <rect class="box" x="20" y="148" width="208" height="128" rx="2"/>
  <text class="tag-d" x="36" y="170">// LAPTOP</text><text class="name" x="36" y="194">DAY SHIFT</text>
  <text class="sub" x="36" y="214">the coordinator runs here</text>
  <text class="sub" x="36" y="230">approve plans, make calls</text>
  <text class="sub" x="36" y="246">review and merge</text>
  <rect class="focal" x="256" y="148" width="208" height="128" rx="2"/>
  <text class="tag" x="272" y="170">// SECURE BOX · SSH</text><text class="name" x="272" y="194">NIGHT SHIFT</text>
  <text class="sub" x="272" y="214">physical, locked down</text>
  <text class="sub" x="272" y="230">lanes + Codex reviews</text>
  <text class="sub" x="272" y="246">routines, eval gates</text>
  <text class="sub" x="272" y="262">Slack alert → morning fix</text>
  <rect class="box" x="492" y="148" width="208" height="128" rx="2"/>
  <text class="tag-d" x="508" y="170">// PHONE</text><text class="name" x="508" y="194">ANYWHERE</text>
  <text class="sub" x="508" y="214">commuting or away</text>
  <text class="sub" x="508" y="230">unblock a worker</text>
  <text class="sub" x="508" y="246">check status, merge</text>
  <text class="sub" x="508" y="262">pick up where I left off</text>
  <rect class="base" x="20" y="312" width="680" height="56" rx="2"/>
  <text class="tag-d" x="36" y="336">// WHERE THE WORK LIVES</text>
  <text class="sub" x="36" y="354">Jira · Confluence · GitHub · Slack. Agents read and write, people decide.</text>
</svg>

The laptop runs the day shift. That's where the coordinator lives, where I approve plans and make the calls.

The night shift runs on a second machine, a physical, locked-down box I SSH into. While I sleep it keeps building lanes, runs long research and Codex reviews, runs scheduled routines and eval gates. The eval gates cost real money per run, so they run under a spend limit that stops below the cap. It also listens to our Slack alerts channel. When something fires at night, it diagnoses the issue and prepares a fix, so in the morning there's usually a fix waiting for my review.

The phone keeps me in the loop when I'm commuting or away from the computer. I answer a blocked worker, check the status or merge a PR that's ready, and pick up where I left off when I'm back.

## What the numbers say

I think the system did it. Here's the timeline. I've written code with AI since Cursor's early days, and I moved to Claude Code when Opus 4.5 came out in November 2025. Switching tools barely moved my month. My Cursor months and my first Claude Code months averaged about the same. In July and August 2026 I was running many agent sessions at once, without the lanes and without independent review. The best that got me was about 7 times my old month. In mid-October the lanes and the fresh reviewers went live, and within four weeks I was at 22. Same agents as August. What changed was the lanes and the second reviewer.


<svg viewBox="0 0 720 360" width="100%" id="diag-eras" role="img" aria-label="Average merged PRs per 30 days in four periods, as a multiple of my old median month. Cursor, July to November 2025: 14 PRs, 0.9 times, median PR 37 lines, no reverts. Claude Code from Opus 4.5, November 2025 to June 2026: 16 PRs, 1.1 times, median PR 100 lines, reverts 0.9%. Many agent sessions with no system, July to mid-October 2026: 70 PRs, 4.9 times, median PR 448 lines, reverts 0.8%. The AI-SDLC, mid-October to November 2026: 262 PRs, 18 times, median PR 299 lines, reverts 0.2%.">
  <style>
    #diag-eras .bar   { fill: rgba(191, 178, 155, 0.35); }
    #diag-eras .hot   { fill: var(--accent); }
    #diag-eras .axis  { stroke: rgba(191, 178, 155, 0.3); stroke-width: 1; }
    #diag-eras .tag-d { font-family: var(--mono); font-size: 10px; fill: var(--text-dim); letter-spacing: 0.16em; }
    #diag-eras .tag   { font-family: var(--mono); font-size: 10px; fill: var(--accent); letter-spacing: 0.16em; }
    #diag-eras .name  { font-family: var(--display); font-size: 19px; fill: var(--text-bright); letter-spacing: 0.04em; }
    #diag-eras .val   { font-family: var(--display); font-size: 24px; fill: var(--text-bright); letter-spacing: 0.02em; }
    #diag-eras .sub   { font-family: var(--mono); font-size: 10.5px; fill: var(--text-dim); }
  </style>
  <text class="tag-d" x="20" y="20">// AVERAGE MERGED PRS PER 30 DAYS, BY HOW I WORKED</text>
  <line class="axis" x1="208" y1="40" x2="208" y2="316"/>
  <text class="name" x="20" y="66">CURSOR</text><text class="sub" x="20" y="82">Jul – Nov 2025</text>
  <rect class="bar" x="208" y="52" width="21" height="24"/>
  <text class="val" x="240" y="74">0.9×</text><text class="sub" x="284" y="72">14 PRS</text>
  <text class="sub" x="208" y="96">median PR 37 lines · reverts 0%</text>
  <text class="name" x="20" y="134">CLAUDE CODE</text><text class="sub" x="20" y="150">from Opus 4.5, Nov 2025</text><text class="sub" x="20" y="164">to Jun 2026</text>
  <rect class="bar" x="208" y="120" width="24" height="24"/>
  <text class="val" x="244" y="142">1.1×</text><text class="sub" x="288" y="140">16 PRS</text>
  <text class="sub" x="208" y="164">median PR 100 lines · reverts 0.9%</text>
  <text class="name" x="20" y="202">AGENTS, NO SYSTEM</text><text class="sub" x="20" y="218">many sessions at once</text><text class="sub" x="20" y="232">Jul – mid-Oct 2026</text>
  <rect class="bar" x="208" y="188" width="108" height="24"/>
  <text class="val" x="328" y="210">4.9×</text><text class="sub" x="372" y="208">70 PRS</text>
  <text class="sub" x="208" y="232">median PR 448 lines · reverts 0.8%</text>
  <text class="tag" x="20" y="262">// WITH THE SYSTEM</text>
  <text class="name" x="20" y="284">AI-SDLC</text><text class="sub" x="20" y="300">mid-Oct – Nov 2026</text>
  <rect class="hot" x="208" y="270" width="400" height="24"/>
  <text class="val" x="620" y="292">18×</text><text class="sub" x="660" y="290">262 PRS</text>
  <text class="sub" x="208" y="314">median PR 299 lines · reverts 0.2%</text>
  <text class="tag-d" x="20" y="348">// × = MULTIPLE OF MY MEDIAN MONTH, JUL 2025 – JUN 2026 (14.5 PRS)</text>
</svg>


Averaged over each whole period, so one good month can't flatter it, agents alone took me to about 5 times my old pace and the AI-SDLC to 18. Reverts stayed under 1% in all four periods. The PRs got smaller than in the agents-only months, which makes them easier to review, and they're still about 5 times bigger than my old median.

The work also wasn't one narrow thing. It ran across services: the agents themselves, a web console, the eval pipeline and the infra. And the independent review kept catching things before they reached a person.

To be fair, a new project started around the same time, and new projects move faster. That explains some of the jump. It doesn't explain why August, with the same agents and no system, stopped at 7. I'm leaving cost out on purpose, because spend numbers aren't mine to publish.

The best evidence against tools like this is [METR's study](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/). 16 experienced developers did 246 tasks in their own repos, and AI made them 19% slower while they felt 20% faster. METR calls it early-2025 tools in one setting, and [now marks it out of date](https://metr.org/blog/2026-02-24-uplift-update/). I agree with the lesson anyway. Using AI inside your old workflow can feel fast and be slow. That's why this setup changes the workflow, so the evidence decides and not how fast it felt.

## "Isn't this just a slop cannon?"

Fair question. 22 times more PRs could just mean 22 times more slop. A PR count proves volume, not quality. So here's one real project from the first commit, with the numbers that would show slop if it were there.

The project is a customer-support agent. It answers pre-sale questions (sizes, materials, shipping, personalization) inside our support desk, using each brand's knowledge base. It runs in one of three modes per site and question type. In Shadow it only logs. In Co-pilot it drafts a reply and a support agent decides. In Live it answers the customer. The move to Live isn't decided by an LLM judge. It's decided by the support team's own grades, against targets the business signed before we started.

**The build**

This wasn't a prompt wrapped in an API. It was the whole system:

| Part | What it does |
|---|---|
| Infra | cloud runtime, networking, queues, deploys |
| Backend | the agent, the router, and the integration with the support desk |
| Back-office app | a web console where the support team reviews, grades and switches modes |
| Observability | logs, traces and alerts on every run |
| Evals | release gates that block a version that scores worse |
| Golden set | real conversations labeled by the support team, versioned |
| CI | tests and checks on every PR, plus a paid eval run when the agent changes |
| Policy KB pipeline | turns support policies into knowledge the agent reads, with owner approval |

| | |
|---|---|
| Empty repo → real customers | 7 weeks |
| My merged PRs | 560 in 10 weeks, 449 of them before the first Live site |
| Median PR | 313 lines |
| Reverts | 0.3% |
| Bugs people found after merge | 8. 5 filed as bugs, 3 caught by QA before the launch on every site |
| Time to fix a filed bug | median about 4 hours, 4 of 5 fixed the same day |

About 1 bug per 70 PRs, each fixed within hours.

**The agent, graded by the support team** (first week of December, every graded conversation)

| KPI | What it means | Target | Measured |
|---|---|---|---|
| Flow correct | answered, asked, or handed off when it should | 95% | **99%** |
| Action correct | did the right thing in the right system | 90% | **98%** |
| Good reply | correct, complete, and sounds like us | 90% | **89%** |
| Coverage | pre-sale conversations the agent handled | 70% | **62%** |

Two of four are well over target. Good reply sits right on the line: 94% and 91% on two days, 82% on the third. Coverage is 8 points short. Two weeks earlier, by a stricter count, it answered fewer than a third.

That's the counter-argument. Slop isn't about how fast code ships. It's about whether anyone can tell what shipped. Here every reply has a grade, every wrong reply has a cause, and only the sites and question types that pass go Live. The rest stay in Co-pilot, where a person approves every reply. The gaps that remain are on a board with an owner, not hidden behind a demo.

## Where to start

You don't need all of it. These are in order of cost.

1. Add Done when and Must not to every ticket, and make the board bounce a ticket that's missing them. In Jira that's a workflow validator or an automation rule. In Linear, an add-on like [Required fields](https://linear.app/integrations/required) moves the issue back.
2. Make the reviewer a named person who isn't the assignee.
3. Never let the builder verify itself. Give each repo a verification skill ([create-verification-skill](https://github.com/cursor/plugins/tree/main/pstack/skills/create-verification-skill) is a good start), let a fresh agent in a fresh worktree re-prove every Done-when line, and make every re-check a new agent.
4. Map the files before you run agents in parallel. Same files, same lane.
5. Give every agent its own worktree and its own port.
6. Cap review, not build. Put the limit on In Review.
7. Give agents a place to stop, a Decision ticket.
8. Give the long jobs and the alerts to a second machine, with a hard spend cap.

If you run agents on a team, what does an agent's "done" have to prove before a person looks at it?
