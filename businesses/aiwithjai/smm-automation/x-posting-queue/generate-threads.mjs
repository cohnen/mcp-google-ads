#!/usr/bin/env node
/**
 * Thread Generator — Auto-produce X thread drafts from kaizen research
 *
 * Reads the latest kaizen research report and/or blog content,
 * generates thread drafts in the queue format, saves to threads/,
 * and optionally enqueues them.
 *
 * Usage:
 *   node generate-threads.mjs                     # dry run: show what would be generated
 *   node generate-threads.mjs --enqueue           # generate + auto-enqueue
 *   node generate-threads.mjs --source kaizen     # only kaizen-based threads
 *   node generate-threads.mjs --source blog       # only blog-based threads
 *   node generate-threads.mjs --count 5           # generate 5 threads (default 5)
 *
 * Output: threads/YYYY-MM-DD-auto-generated.md
 */

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const THREADS_DIR = join(__dirname, 'threads');
const MEMORY_DIR = '/Users/clawdbot/clawd/memory';
const KAIZEN_PATTERN = /kaizen-research-(\d{4}-\d{2}-\d{2})\.md$/;
const BLOG_DIR = '/Users/clawdbot/clawd/businesses/aiwithjai/content';

function parseArgs() {
  const args = process.argv.slice(2);
  return {
    enqueue: args.includes('--enqueue'),
    source: args.includes('--source') ? args[args.indexOf('--source') + 1] || 'both' : 'both',
    count: args.includes('--count') ? parseInt(args[args.indexOf('--count') + 1]) || 5 : 5,
  };
}

function getLatestKaizenPath() {
  if (!existsSync(MEMORY_DIR)) return null;
  const files = readdirSync(MEMORY_DIR)
    .filter(f => KAIZEN_PATTERN.test(f))
    .sort()
    .reverse();
  return files.length > 0 ? join(MEMORY_DIR, files[0]) : null;
}

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

/**
 * Generate thread drafts from kaizen research findings.
 * Each thread follows:
 *   Hook (Seems like... / Looks like... / Maybe...)
 *   Pain Pill (bleeding X/month)
 *   Pattern observation
 *   Specific example
 *   Takeaway
 *   CTA to /calc/ (in last tweet, marked as reply)
 */
function generateThreads(kaizenContent, blogContent, count, sourceType) {
  const today = formatDate(new Date());
  const timestamp = new Date().toISOString();

  // Extract findings from kaizen
  const findings = [];
  if (kaizenContent && (sourceType === 'both' || sourceType === 'kaizen')) {
    const findingBlocks = kaizenContent.split(/### \d+\.\s+/);
    for (const block of findingBlocks) {
      const lines = block.trim().split('\n');
      if (lines.length < 2) continue;

      const titleLine = lines[0];
      const obsLine = lines.find(l => l.startsWith('**Observation:**') || l.startsWith('**Why It Matters:'));
      const whatWeDo = lines.filter(l => l.startsWith('- ')).slice(0, 3);

      const title = cleanTitle(titleLine);
      const observation = obsLine ? obsLine.replace(/^\*\*(Observation|Why It Matters):\*\*\s*/, '').trim() : '';

      if (title || observation) {
        findings.push({ title, observation, whatWeDo, source: 'kaizen' });
      }
    }
  }

  // Extract topics from recent blog posts
  const blogTopics = [];
  if (blogContent && (sourceType === 'both' || sourceType === 'blog')) {
    const files = readdirSync(BLOG_DIR)
      .filter(f => f.endsWith('.md') && !f.startsWith('_') && f !== 'pipeline-registry.json')
      .sort()
      .reverse()
      .slice(0, 5);

    for (const file of files) {
      const content = readFileSync(join(BLOG_DIR, file), 'utf8');
      const title = content.split('\n')[0]?.replace(/^#\s*/, '').trim() || file;
      const firstPara = content.split('\n\n').find(p => p.length > 50)?.slice(0, 200) || '';
      blogTopics.push({ title, firstPara, source: 'blog' });
    }
  }

  // --- THREAD TEMPLATES ---
  // These are the specific thread structures we generate

  const threadTemplates = [];

  // KAizen-based threads
  for (const f of findings) {
    const thread = buildKaizenThread(f, today);
    if (thread) threadTemplates.push(thread);
  }

  // Blog-based threads
  for (const topic of blogTopics) {
    const thread = buildBlogThread(topic, today);
    if (thread) threadTemplates.push(thread);
  }

  // Always add a generic pain thread if we don't have enough
  while (threadTemplates.length < count) {
    threadTemplates.push(buildGenericPainThread(today, threadTemplates.length));
  }

  return threadTemplates.slice(0, count);
}

function cleanTitle(title) {
  return title.replace(/^#+\s*/, '').replace(/\*\*/g, '').trim();
}

function buildKaizenThread(finding, today) {
  const title = cleanTitle(finding.title).toLowerCase();
  const obs = finding.observation.toLowerCase();
  const cleanAngleTitle = cleanTitle(finding.title);

  // Map findings to thread structures
  if (title.includes('openai') || title.includes('chatgpt') || title.includes('codex')) {
    return {
      angle: 'OpenAI platform merger making AI employees actually work',
      hook: 'Seems like the AI industry finally figured out what small business owners already knew.',
      tweets: [
        `Seems like the AI industry finally figured out what small business owners already knew.`,
        `You don't need 6 tools. You need one system that actually works.`,
        `OpenAI just merged ChatGPT and Codex into one platform. That means your AI employee can write, research, and execute without switching contexts.`,
        `Most small businesses aren't failing because AI doesn't work. They're failing because they bought 6 subscriptions and nothing connects.`,
        `A unified platform changes that. One conversation. One system. One AI employee that actually does the job.`,
        `Classic tech industry. Overcomplicated the problem for 2 years, then circled back to "just make it work."`,
        `I built this exact setup for my own business. Three AI employees. One system. No context switching.`,
        null, // CTA reply
      ],
      cta: "I built a calculator that shows exactly how much your business loses when systems don't connect. Most owners are shocked. \u2192 /calc/?utm_source=x&utm_medium=thread&utm_campaign=openai-merger",
      source: finding.source,
    };
  }

  if (title.includes('claude') || title.includes('cloudflare') || title.includes('managed agent')) {
    return {
      angle: 'Claude agents on Cloudflare eliminating maintenance overhead',
      hook: 'Looks like the ceiling on what an AI employee can do just moved up.',
      tweets: [
        `Looks like the ceiling on what an AI employee can do just moved up.`,
        `Claude just launched managed agents on Cloudflare.`,
        `The key detail: agents can now create accounts and buy domains on their own. Zero human intervention.`,
        `That changes the math on maintenance. Your AI employee doesn't need a babysitter every time it needs infrastructure.`,
        `I used to spend 3 hours a week keeping my agents alive. That's $1,200/month of my time on maintenance.`,
        `Autonomous provisioning turns that $1,200 into zero.`,
        `The businesses winning with AI aren't the ones with the best models. They're the ones with the lowest maintenance overhead.`,
        null,
      ],
      cta: 'That $1,200/month maintenance cost adds up. I built a calculator that shows your actual AI ops burn. \u2192 /calc/?utm_source=x&utm_medium=thread&utm_campaign=claude-cloudflare',
      source: finding.source,
    };
  }

  if (title.includes('gpt') || title.includes('hallucination') || title.includes('instant')) {
    return {
      angle: 'GPT-5.5 hallucinations down 52% making AI employees reliable',
      hook: 'Maybe the trust problem with AI employees just got solved.',
      tweets: [
        `Maybe the trust problem with AI employees just got solved.`,
        `GPT-5.5 dropped hallucination reduction by 52.5% in high-stakes prompts.`,
        `If you've been holding back from putting AI on real work, this is the threshold crossing.`,
        `The #1 objection I hear: "I can't trust AI with client work."`,
        `At 52% fewer hallucinations, that argument gets harder to make.`,
        `I started putting AI on real work when the error rate dropped below what I tolerate from human employees. We crossed that line months ago.`,
        `What's your actual reason for not having an AI employee yet?`,
        null,
      ],
      cta: 'Curious what tasks your business could hand to a reliable AI employee? I built a calculator that shows you. \u2192 /calc/?utm_source=x&utm_medium=thread&utm_campaign=gpt55-reliability',
      source: finding.source,
    };
  }

  if (title.includes('pilot') || title.includes('governance') || title.includes('88%') || title.includes('fail')) {
    return {
      angle: '88% of AI pilots fail due to governance, not technology',
      hook: '88% of AI pilots fail. The reason is not what you think.',
      tweets: [
        `88% of AI pilots fail. The reason is not what you think.`,
        `It's not the technology. It's governance.`,
        `Companies buy AI tools, throw them at teams, and expect magic. When nobody's responsible for making them work, they don't.`,
        `The 12% that succeed have one thing in common: someone owns the outcome.`,
        `That's what "AI employee" means. Not a tool you experiment with. A system that has a job description and a manager.`,
        `If your AI setup doesn't have an owner, it's already on the path to failure.`,
        `I run 3 businesses on AI employees. The difference between what works and what doesn't is always ownership.`,
        null,
      ],
      cta: 'Not sure if your AI setup has the ownership structure to succeed? I built a tool that tells you. \u2192 /calc/?utm_source=x&utm_medium=thread&utm_campaign=ai-governance',
      source: finding.source,
    };
  }

  // Generic kaizen thread
  const angleTitle = cleanAngleTitle?.substring(0, 60) || 'New development in AI';
  const hookTopic = angleTitle.toLowerCase().substring(0, 40);
  return {
    angle: `AI insight: ${angleTitle}`,
    hook: `Seems like everyone's talking about ${hookTopic} but missing the real story.`,
    tweets: [
      `Seems like everyone's talking about ${hookTopic} but missing the real story.`,
      `${(finding.observation || '').substring(0, 240)}`,
      `What this actually means for small business owners: less complexity, more leverage.`,
      `The industry is moving toward systems that work without constant human intervention.`,
      `That changes who wins. Not the company with the best AI. The company that actually runs it in production.`,
      `I run production AI employees across 3 businesses. The gap between "tried AI" and "runs on AI" is wider than most people realize.`,
      null,
    ],
    cta: 'Want to know where your business actually stands on that gap? I built a 30-second calculator. \u2192 /calc/?utm_source=x&utm_medium=thread&utm_campaign=ai-gap',
    source: finding.source,
  };
}

function buildBlogThread(topic, today) {
  const title = topic.title.toLowerCase();

  if (title.includes('pricing') || title.includes('cost') || title.includes('price')) {
    return {
      angle: 'AI employee pricing gap: $999 to $500K',
      hook: 'AI agent setup costs range from $999 to $500K. That range tells you everything about the market.',
      tweets: [
        `AI agent setup costs range from $999 to $500K. That range tells you everything about the market.`,
        `Nobody knows what this stuff should cost. And that's a problem if you're buying.`,
        `The $999 option: pre-built template, minimal customization, works for simple workflows.`,
        `The $500K option: full enterprise deployment, custom infrastructure, dedicated team.`,
        `Most small businesses need something in between. A custom AI employee that actually knows your business. Built in 48 hours. For $999.`,
        `The market is fragmented because the technology is still maturing. But the pricing signal is clear: this stuff works, and people pay real money for it.`,
        `I looked at 20+ pricing models across the industry and wrote up what each tier actually gets you.`,
        null,
      ],
      cta: 'I put together a calculator that shows what tier your business actually needs. 30 seconds. \u2192 /calc/?utm_source=x&utm_medium=thread&utm_campaign=pricing-gap',
      source: 'blog',
    };
  }

  if (title.includes('law') || title.includes('legal') || title.includes('firm')) {
    return {
      angle: 'Law firms bleeding billable hours to admin work',
      hook: 'Solo law firm owners spend 4+ hours a day on non-billable work. That is $800/day in lost revenue.',
      tweets: [
        `Solo law firm owners spend 4+ hours a day on non-billable work. That is $800/day in lost revenue.`,
        `Intake forms. Calendar management. Follow-ups. Billing. None of it generates income.`,
        `One firm owner told me he lost a $40K case because his intake system dropped the ball on a lead.`,
        `Not a technical problem. An administrative one.`,
        `The firms winning with AI aren't automating legal work. They're automating the business of law.`,
        `I wrote up exactly what legal tasks an AI employee handles better than a paralegal. Spoiler: most of the ones nobody wants to do anyway.`,
        null,
      ],
      cta: 'I built a calculator that shows exactly how much non-billable work is costing your firm. \u2192 /calc/?utm_source=x&utm_medium=thread&utm_campaign=law-firm-admin',
      source: 'blog',
    };
  }

  if (title.includes('service') || title.includes('small business') || title.includes('compare') || title.includes('best')) {
    return {
      angle: 'AI agent services comparison reveals massive quality gap',
      hook: 'I looked at every AI agent service for small businesses. Most of them will waste your time.',
      tweets: [
        `I looked at every AI agent service for small businesses. Most of them will waste your time.`,
        `8 major platforms. 6 pricing tiers. 50+ features claimed. 3 that actually work in production.`,
        `The pattern: great demos, terrible onboarding. You pay for setup, get a generic template, and spend weeks customizing it yourself.`,
        `That's not a service. That's a trial with a price tag.`,
        `The ones that work start with your actual workflow. Not a template. Not a demo. Your actual business process.`,
        `I compared all 8 services head to head. If you're buying an AI agent today, read this first.`,
        null,
      ],
      cta: 'Not sure which provider fits your business? I built a calculator that matches you. \u2192 /calc/?utm_source=x&utm_medium=thread&utm_campaign=service-comparison',
      source: 'blog',
    };
  }

  // Generic blog thread
  return {
    angle: `Content deep dive: ${(topic.title || 'New article').substring(0, 60)}`,
    hook: `I wrote something worth reading this week. About ${(topic.title || 'AI for business').toLowerCase().substring(0, 50)}.`,
    tweets: [
      `I wrote something worth reading this week. About ${(topic.title || 'AI for business').toLowerCase().substring(0, 50)}.`,
      `${(topic.firstPara || '').substring(0, 240)}`,
      `Published on ai.withjai.com. I don't publish much on the blog. When I do, it's because the topic needed more than a tweet.`,
      `This one is worth your time if you're running a business and wondering where AI actually fits.`,
      null,
    ],
    cta: 'Free calculator: find your AI employee ROI in 30 seconds. \u2192 /calc/?utm_source=x&utm_medium=thread&utm_campaign=blog-promo',
    source: 'blog',
  };
}

function buildGenericPainThread(today, index) {
  const pains = [
    {
      angle: 'The 2AM lead that nobody followed up on',
      hook: '3 AM. A lead fills out your contact form. Nobody sees it until Monday. You just lost $X.',
      tweets: [
        `3 AM. A lead fills out your contact form. Nobody sees it until Monday. You just lost $X.`,
        `Most businesses are so focused on generating leads that they forget to catch them.`,
        `An AI employee that monitors your intake 24/7 and replies within 2 minutes would change your close rate more than any marketing campaign.`,
        `Speed to lead is the highest-leverage metric in small business. A 5-minute reply converts 10x better than a 24-hour reply.`,
        `Your marketing budget is wasted if nobody catches the ball.`,
        `Just a thought.`,
        null,
      ],
      cta: 'How many leads is your business losing to slow response times? I built a calculator that shows the exact number. \u2192 /calc/?utm_source=x&utm_medium=thread&utm_campaign=lead-response',
    },
    {
      angle: 'The tool treadmill trap',
      hook: 'Subscribed to 6 AI tools this quarter. Every one promised to save hours. Net result: less done than before.',
      tweets: [
        `Subscribed to 6 AI tools this quarter. Every one promised to save hours. Net result: less done than before.`,
        `The tool treadmill is real. More subscriptions. More tabs. More dashboards to check.`,
        `Zero systems actually running in production. Six invoices for stuff you trial-and-abandoned.`,
        `I replaced most of my AI stack with 3 employees that actually run in production.`,
        `Not more tools. Less tools. More output.`,
        `The businesses winning with AI aren't the ones with the most subscriptions. They're the ones running the fewest systems that actually work.`,
        null,
      ],
      cta: 'I built a tool that shows you which of your subscriptions are worth keeping and which are burning money. \u2192 /calc/?utm_source=x&utm_medium=thread&utm_campaign=tool-treadmill',
    },
    {
      angle: 'The human API problem',
      hook: 'On paper it\'s automated. In reality, you\'re the human API.',
      tweets: [
        'On paper it\'s automated. In reality, you\'re the human API.',
        'CRM here. Scheduler there. Notes somewhere else. Someone still copy-pastes between all of them.',
        "That's not automation. That's a job title you didn't mean to create.",
        "I see this pattern in every small business I work with. 6 connected tools, 0 connected workflows.",
        'The fix isn\'t another tool. It\'s one system that connects the phone, inbox, CRM, and calendar.',
        'No human bridge. No copy-paste. No "I\'ll get to it later."',
        null,
      ],
      cta: 'Want to see how much your "human API" is costing you? 30-second calculator, real answer. \u2192 /calc/?utm_source=x&utm_medium=thread&utm_campaign=human-api',
    },
    {
      angle: 'Domain expertise as AI moat',
      hook: 'Seems like the hardest part of AI isn\'t the AI anymore.',
      tweets: [
        'Seems like the hardest part of AI isn\'t the AI anymore.',
        "It's knowing what 'right' looks like.",
        "The dispatcher routing trucks for 15 years. The law firm owner who knows which leads are real after one call.",
        'That knowledge is the moat. The AI just turns it into a live system.',
        "The shift from 'can you build it' to 'can you tell whether it's right' is where most businesses get stuck.",
        'Domain expertise beats technical skill in AI implementation. Every time.',
        null,
      ],
      cta: "I built a calculator that maps your domain expertise into an AI employee ROI. \u2192 /calc/?utm_source=x&utm_medium=thread&utm_campaign=domain-moat",
    },
    {
      angle: 'The boring AI use cases print money',
      hook: 'Seems like everyone is trying to get AI to write code.',
      tweets: [
        'Seems like everyone is trying to get AI to write code.',
        'The real money is getting AI to chase receipts.',
        'At SMB scale, accountants are mostly paid to pester people for paperwork. That\'s a $500/mo employee doing $50/mo work.',
        'The boring AI use cases print money.',
        'Phone answering. Appointment booking. Receipt chasing. Nothing sexy about it.',
        "Seems like a weird flex to say 'I use AI to code' when the guy next door uses it to collect $48K/yr that was falling through the cracks.",
        'The most profitable AI employee is the one doing the job nobody wants.',
        'Just a thought.',
      ],
      cta: "What's the most boring thing your business does? I built a calculator that shows how much it costs. \u2192 /calc/?utm_source=x&utm_medium=thread&utm_campaign=boring-ai",
    },
  ];

  return pains[index % pains.length];
}

function formatThreadToMarkdown(thread, today) {
  const lines = [];
  const date = today;

  lines.push(`# Queue Drafts — ${date}`);
  lines.push('');
  lines.push(`> **Auto-generated:** ${new Date().toISOString()}`);
  lines.push(`> **Source:** ${thread.source}`);
  lines.push(`> **Positioning rules:** Say "employee", "live", "working", "revenue". Never "audit", "agent", "tokens". No em dashes.`);
  lines.push('');
  lines.push('---');
  lines.push('');

  lines.push(`## Thread: ${thread.angle}`);
  lines.push(`**Hook:** ${thread.hook}`);
  lines.push('');

  for (let i = 0; i < thread.tweets.length; i++) {
    const tweet = thread.tweets[i];
    if (tweet === null) {
      // CTA goes in reply
      lines.push(`**T${i + 1} (reply - CTA):**`);
      lines.push(thread.cta);
      lines.push('');
    } else {
      lines.push(`**T${i + 1}:**`);
      lines.push(tweet);
      lines.push('');
    }
  }

  return lines.join('\n');
}

function main() {
  const opts = parseArgs();
  const today = formatDate(new Date());

  console.log(`\n=== THREAD GENERATOR ===`);
  console.log(`Date: ${today}`);
  console.log(`Count: ${opts.count}`);
  console.log(`Source: ${opts.source}`);
  console.log(`Enqueue: ${opts.enqueue ? 'YES (after generation)' : 'NO (dry run)'}`);
  console.log('');

  // Load kaizen content
  let kaizenContent = '';
  const kaizenPath = getLatestKaizenPath();
  if (kaizenPath && (opts.source === 'both' || opts.source === 'kaizen')) {
    kaizenContent = readFileSync(kaizenPath, 'utf8');
    console.log(`Loaded kaizen: ${kaizenPath.split('/').pop()}`);
  } else {
    console.log('No kaizen research found (or not requested)');
  }

  // Generate threads
  const threadTemplates = generateThreads(kaizenContent, null, opts.count, opts.source);

  if (threadTemplates.length === 0) {
    console.log('ERROR: No threads generated');
    process.exit(1);
  }

  // Write to file
  const outputFile = join(THREADS_DIR, `${today}-auto-generated.md`);
  const markdown = threadTemplates.map(t => formatThreadToMarkdown(t, today)).join('\n');
  writeFileSync(outputFile, markdown);

  console.log(`\nGenerated ${threadTemplates.length} thread(s) to: ${outputFile}`);
  for (let i = 0; i < threadTemplates.length; i++) {
    const t = threadTemplates[i];
    const tweetCount = t.tweets.length;
    console.log(`  ${i + 1}. [${t.source}] "${t.angle}" — ${tweetCount} tweets`);
  }

  // Auto-enqueue if requested
  if (opts.enqueue) {
    console.log(`\nAuto-enqueuing ${threadTemplates.length} threads...`);
    const result = execSync(`node ${join(__dirname, 'enqueue.mjs')} "${outputFile}"`, {
      encoding: 'utf8',
      timeout: 30000,
    });
    console.log(result);
  }

  console.log(`\nDone.${opts.enqueue ? ' Threads enqueued.' : ' Use --enqueue to also schedule them.'}`);
}

main();
