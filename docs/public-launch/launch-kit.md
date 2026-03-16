# Launch Kit

The public repo URL is `https://github.com/firetix/skill-bouncer`. The live demo URL is `https://skill-bouncer.vercel.app`.

## Core Angle

Skill Bouncer is TSA for agent skills: scan the skill before install, deny overreach with a readable receipt, then bundle the safe ones.

## Launch Sequence

### Day 0

1. Publish the fresh public repo export
2. Deploy the public Vercel demo
3. Add screenshots and GIF to the README
4. Create a GitHub release

### Hour 1

1. Post the X thread
2. Post LinkedIn
3. Submit Show HN

### Days 1-3

1. Publish the technical article to Dev.to and Hashnode
2. Share in MCP and AI security communities that allow self-promo
3. DM a short note to builders who work on registries, MCP tooling, or agent security

### Week 1

1. Consider Indie Hackers or Product Hunt only if the repo and demo already have traction

## GitHub Release Note

### Title

`Skill Bouncer v0.1.0`

### Body

Skill Bouncer is an open-source intake gate for agent skills.

What ships in `v0.1.0`:

- upload your own `SKILL.md` files
- load the built-in `research-10` dataset
- inspect `ALLOW` / `REVIEW` / `DENY` receipts with exact quoted evidence
- compare analyzer output against curated ground truth
- bundle approved skills only
- run the same smoke test locally or against a deployed Vercel URL

Repo: `https://github.com/firetix/skill-bouncer`  
Demo: `https://skill-bouncer.vercel.app`

## X Thread

### Post 1

Agents keep installing random skills from the internet.

So I built Skill Bouncer.

It scans a `SKILL.md` before install, denies overreach with a readable receipt, and bundles only the safe ones.

Repo: `https://github.com/firetix/skill-bouncer`

### Post 2

The wedge is intentionally narrow.

Skill Bouncer is not trying to be a full runtime AI firewall.

It is the intake checkpoint before a third-party skill gets trusted.

### Post 3

The demo is simple:

1. upload a batch of skills  
2. open the suspicious one first  
3. read the denial receipt in one breath  
4. build a bundle from the approved survivors

### Post 4

I also shipped a built-in `research-10` dataset:

- 4 allow
- 3 review
- 3 deny

Each sample includes provenance and a curated expected verdict so the UI shows where the analyzer matches or misses.

### Post 5

The part I care about most:

receipts show exact quoted lines from the skill text.

No vague “risk score says no.”

### Post 6

Competitive framing:

- not a registry
- not a generic eval suite
- not a broad enterprise AI security platform

It is a lightweight gate that should sit before installation.

### Post 7

If you work on MCP tooling, registries, or agent security, I’d love feedback on where the current rules are too strict or too weak.

Repo: `https://github.com/firetix/skill-bouncer`  
Demo: `https://skill-bouncer.vercel.app`

## Two Short X Posts

### Short Post A

Most skill installs are still trust-based.

Skill Bouncer adds a checkpoint:

- scan the skill
- deny overreach
- quote the exact line
- bundle the safe ones

`research-10` ships with the repo so the demo is benchmarkable from day one.

### Short Post B

Interesting product gap:

registries help you discover tools  
runtime AI security helps you police execution  

but there is still a missing step right before install.

That is the wedge for Skill Bouncer.

## LinkedIn Post

Most agent ecosystems still rely on trust at the exact point where they probably should not: skill installation.

That is why I built Skill Bouncer.

It is a narrow, open-source intake gate for `SKILL.md` files. You can upload third-party skills, inspect an `ALLOW` / `REVIEW` / `DENY` receipt with exact quoted evidence, and build a bundle only from the approved skills.

I deliberately did **not** position this as a general AI firewall.

The job here is simpler:

- inspect the skill before install
- deny overreach with a readable reason
- prove the system is selective by allowing legitimate scoped skills

The repo also ships with a built-in `research-10` dataset so the analyzer can be evaluated against curated real-world-inspired patterns instead of demo-only examples.

If you work on MCP tooling, agent registries, or AI security, I’d appreciate feedback on two things:

1. which risky patterns are still missing
2. where the current policy is too strict for legitimate workflows

Repo: `https://github.com/firetix/skill-bouncer`  
Demo: `https://skill-bouncer.vercel.app`

## Show HN

### Title Options

- `Show HN: Skill Bouncer – TSA for agent skills`
- `Show HN: Skill Bouncer scans SKILL.md files before install`
- `Show HN: Skill Bouncer denies overreaching agent skills with readable receipts`

### Post Body

I built Skill Bouncer, an open-source intake gate for third-party `SKILL.md` files.

The core idea is simple: before a skill gets trusted, parse it, infer what capabilities it is really asking for, decide `ALLOW` / `REVIEW` / `DENY`, and show a receipt with the exact quoted lines that triggered the decision.

I kept the scope deliberately narrow. This is not a runtime AI firewall or a generic eval framework. It is the pre-install checkpoint that I think is missing in current agent tooling.

The repo includes:

- anonymous upload flow for your own skill batch
- a built-in `research-10` dataset with provenance and curated ground truth
- bundle composition from approved skills only
- Playwright smoke tests that can run locally or against the deployed Vercel URL

I’d especially like feedback on:

1. false positives for legitimate skills
2. risky patterns I should add to the dataset
3. whether this belongs in front of registries, MCP servers, or both

Repo: `https://github.com/firetix/skill-bouncer`  
Demo: `https://skill-bouncer.vercel.app`

### First Comment FAQ

Q: Is this trying to replace runtime AI security products?  
A: No. It is intentionally narrower: pre-install review of skill definitions.

Q: Does it execute uploaded skills?  
A: No. Uploaded content is treated as untrusted text only.

Q: Why ship a built-in dataset?  
A: To make the demo benchmarkable and show where the analyzer matches or misses curated ground truth.

Q: Why anonymous uploads?  
A: So anyone can try the app quickly, but the public deployment uses upload caps, per-route rate limits, and TTL-backed KV storage.

## Technical Article Draft

### Title

`The Missing Step In Agent Tooling: Screening Skills Before Installation`

### Draft

Most conversations about agent safety start too late.

They start at runtime, after the tool is already trusted, wired in, and one bad instruction away from doing something expensive or embarrassing.

But there is an earlier moment that still gets treated casually: the install step.

That is the gap Skill Bouncer is built around.

Skill Bouncer is a small open-source app that reviews third-party `SKILL.md` files before they reach an agent bundle. It parses the skill, infers what capabilities the instructions imply, applies a deterministic policy, and returns one of three decisions: `ALLOW`, `REVIEW`, or `DENY`.

The part that matters most is not the label. It is the receipt.

If a skill is denied, the UI shows the exact quoted lines that triggered the decision. That turns the system from a vague scorecard into something a developer can audit quickly.

I also wanted the product to prove selectivity. Too many safety demos collapse into a fancy blocklist. So the built-in `research-10` dataset is intentionally mixed: 4 allow, 3 review, 3 deny. The point is to show that the analyzer can accept legitimate scoped skills while still catching overreach and manipulation patterns.

The competitive landscape made the wedge clearer:

- runtime AI security vendors are focused on live enforcement and governance
- eval tools are focused on broader testing
- registries are focused on discovery

What felt missing was a lightweight, inspectable control that sits **before installation**.

That narrow scope also makes the product easier to deploy publicly. The Vercel version supports anonymous uploads, but the deployment is intentionally hardened:

- upload caps
- per-route rate limits
- TTL-backed KV storage
- no execution of uploaded content
- no public listing of saved batches

The most useful next step for Skill Bouncer is not trying to become an all-in-one security platform. It is getting sharper at one job:

helping builders decide whether a third-party skill deserves trust.

Repo: `https://github.com/firetix/skill-bouncer`  
Demo: `https://skill-bouncer.vercel.app`

## Recommended Places To Post

- GitHub release and pinned README
- X
- LinkedIn
- Show HN
- Dev.to
- Hashnode
- Indie Hackers after initial traction
- `r/LocalLLaMA` only with technical, rule-compliant copy
- MCP, AI security, and agent-tooling Discord or Slack communities that allow launches
