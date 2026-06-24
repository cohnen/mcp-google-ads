// MailPoet Welcome Automation Setup for AI Employee Calculator
// Task: AIJ-315 — Wire MailPoet automation: segment → welcome sequence
// Run via: playwriter run scripts/mailpoet-welcome-automation.js
//
// Prerequisites:
//   - Logged into ai.withjai.com/wp-admin via Chrome
//   - MailPoet plugin active
//   - Segment "AI Employee Calculator" (ID 5) already exists
//
// What this does:
//   1. Navigates to MailPoet Automations
//   2. Creates a new automation triggered by "Subscribed to segment"
//   3. Adds 5 "Send Email" steps with delays from the welcome sequence
//
// Email content source: content/email-sequences/aij-203-calc-welcome-sequence.md

const SEGMENT_NAME = 'AI Employee Calculator';
const SENDER_NAME = 'Jairo';
const SENDER_EMAIL = 'jairo@ai.withjai.com';

const EMAILS = [
  {
    subject: 'Your monthly bleed breakdown is here',
    delayDays: 0,
    body: `Hey,

You just ran the AI Employee Calculator. Here's what it found.

Every month, your business loses money to three things:

1. Slow lead response — Leads that go cold before anyone replies
2. Manual labor on automatable work — Hours spent on email, scheduling, follow-ups
3. Churn from neglected clients — Clients who leave because nobody checked in

The fix isn't another tool. It's an AI employee that handles all three. Connected to your inbox, your calendar, your CRM. Running 24/7.

Over the next 12 days I'll send you a few emails showing exactly how business owners are using AI employees to stop this bleeding.

Not theory. Real setups running right now.

Talk soon,
Jairo`,
  },
  {
    subject: 'The follow-up that cost $47,000',
    delayDays: 2,
    body: `A founder I talked to last month had a deal sitting in his inbox for 3 days.

He was busy. His assistant was busy. Nobody followed up.

The prospect went with a competitor. Deal size: $47,000.

Here's what makes this painful: the follow-up would have taken 90 seconds.

This is the gap most business owners don't see. It's not about working harder. It's about having something that never forgets to follow up.

That's what an AI employee does.

If you ran the calculator, slow lead response was one of your top line items. An AI employee responds to every lead in under 60 seconds. Even at 11pm on a Saturday.

More on this in a few days.

Jairo`,
  },
  {
    subject: 'How a real estate agency stopped losing leads in 48 hours',
    delayDays: 5,
    body: `A real estate team (12 agents) was spending 90 minutes every morning processing leads. CRM checks. First replies. Cross-referencing listings. Scheduling showings.

That's 90 minutes per agent per day. $75K/year in salary equivalent going to work an AI employee does in 3 minutes.

They set up an AI employee. Here's what it handles now:

1. Lead response — Every inbound lead gets a reply in under 60 seconds. With property matches and a link to book a showing.
2. Showing coordination — No more 4-6 back-and-forth emails per showing. The AI handles scheduling, reschedules, and reminders.
3. Follow-up sequences — A lead goes quiet for 5 days, the AI sends a nudge. Open house visitors get checked in and followed up automatically.

Cost: $999 setup. The AI runs for $7/month in API costs.
Time saved: 90 minutes per agent per day.

The agents didn't learn anything technical. They kept doing what they do. The AI handled everything around it.

If this sounds like something your business could use, I build these for a living.

More soon,
Jairo`,
  },
  {
    subject: 'Your #1 fix, based on your calculator result',
    delayDays: 9,
    body: `Based on what the calculator showed, here's what I'd fix first:

If slow lead response was your biggest bleed:
An AI employee that monitors your inbox 24/7 and replies to every new lead in under 60 seconds. Personalized. With next steps. Even at 11pm on a Saturday.

If manual labor was your biggest bleed:
An AI employee that handles email triage (inbox zero by 9 AM), calendar management (no more scheduling tennis), and follow-up sequences on autopilot.

If client churn was your biggest bleed:
An AI employee that touches every client every 30 days. Check-in emails. Renewal reminders. Upsell alerts when a client hits a trigger.

Each of these is a 30-minute setup. One call, and I build it.

The calculator showed you the number. This is the done-for-you version.

Jairo`,
  },
  {
    subject: 'Ready to have this done for you?',
    delayDays: 12,
    body: `Here's the deal.

I build AI employees for business owners who are tired of watching money leak every month.

AI Employee Setup — $999

What you get:
- 1 custom AI employee built for your specific workflow
- Connected to your email, calendar, and tools
- Running within 48 hours of our kickoff call
- 14 days of support to iron out the kinks

If it doesn't save your team 10+ hours in the first week, you don't pay.

How it works:
1. Book a 45-minute call at ai.withjai.com/ai-employee/
2. We map your workflow and identify the highest-impact automation
3. I build it, connect it, and it starts working
4. You see results within the first week

No reports. No strategy documents. A working AI employee doing real work.

The calculator showed you the number. This is how you stop it.

Book your AI Employee Setup call → https://ai.withjai.com/ai-employee/

Talk soon,
Jairo`,
  },
];

async function run({ page }) {
  // Navigate to MailPoet Automations
  await page.goto('https://ai.withjai.com/wp-admin/admin.php?page=mailpoet-automation');
  await page.waitForLoadState('networkidle');
  console.log('Loaded MailPoet Automations page');

  // Click "Create New Automation"
  const createBtn = page.locator('button:has-text("Create"), a:has-text("Create"), button:has-text("New"), a:has-text("New")').first();
  await createBtn.waitFor({ timeout: 10000 });
  await createBtn.click();
  await page.waitForLoadState('networkidle');
  console.log('Clicked create new automation');

  // Wait for template picker or empty automation
  // Try "Start from scratch" if template picker appears
  const scratchBtn = page.locator('text=Start from scratch, text=Blank, text=Create custom').first();
  if (await scratchBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
    await scratchBtn.click();
    await page.waitForLoadState('networkidle');
    console.log('Selected blank automation');
  }

  // STEP 1: Set trigger to "Someone subscribes to segment"
  // Click on trigger step to configure
  const triggerStep = page.locator('[data-automation-id="trigger"], .mailpoet-automation-trigger, [class*="trigger"]').first();
  await triggerStep.waitFor({ timeout: 10000 });
  await triggerStep.click();
  await page.waitForLoadState('networkidle');

  // Select "Subscribes to segment" or "Someone subscribes" trigger
  const segmentTrigger = page.locator('text=segment, text=Subscribes to list, text=Someone subscribes').first();
  await segmentTrigger.waitFor({ timeout: 10000 });
  await segmentTrigger.click();
  await page.waitForLoadState('networkidle');
  console.log('Selected subscription trigger');

  // Select the "AI Employee Calculator" segment
  const segmentSelect = page.locator('select, [role="listbox"], .mailpoet-segment-select').first();
  await segmentSelect.waitFor({ timeout: 10000 });
  await segmentSelect.click();
  const segmentOption = page.locator(`text=${SEGMENT_NAME}`).first();
  await segmentOption.click();
  console.log(`Selected segment: ${SEGMENT_NAME}`);

  // Confirm trigger selection
  const doneBtn = page.locator('button:has-text("Done"), button:has-text("Save"), button:has-text("Apply")').first();
  if (await doneBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
    await doneBtn.click();
    await page.waitForLoadState('networkidle');
  }

  // STEP 2: Add 5 email steps with delays
  for (let i = 0; i < EMAILS.length; i++) {
    const email = EMAILS[i];
    console.log(`Adding email ${i + 1}: "${email.subject}" (delay: ${email.delayDays}d)`);

    // Click "+" or "Add step" button
    const addStepBtn = page.locator('button:has-text("Add step"), button:has-text("+"), [data-action="add-step"]').first();
    await addStepBtn.waitFor({ timeout: 10000 });
    await addStepBtn.click();
    await page.waitForLoadState('networkidle');

    // Select "Send Email" action
    const sendEmailBtn = page.locator('text=Send email, text=Send Email').first();
    await sendEmailBtn.waitFor({ timeout: 10000 });
    await sendEmailBtn.click();
    await page.waitForLoadState('networkidle');

    // Set delay (wait X days) - click on delay control
    if (email.delayDays > 0) {
      const delayInput = page.locator('input[type="number"], input[placeholder*="day"], input[min]').first();
      if (await delayInput.isVisible({ timeout: 3000 }).catch(() => false)) {
        await delayInput.fill(String(email.delayDays));
      }
    }

    // Fill in email subject
    const subjectInput = page.locator('input[name*="subject"], input[placeholder*="Subject"], input[placeholder*="subject"]').first();
    await subjectInput.waitFor({ timeout: 10000 });
    await subjectInput.fill(email.subject);

    // Fill in email body - click into editor
    const bodyEditor = page.locator('[contenteditable="true"], .mailpoet-editor, textarea, iframe').first();
    await bodyEditor.waitFor({ timeout: 10000 });
    await bodyEditor.click();

    // Paste email body (handle both rich text and plain text)
    if (await bodyEditor.getAttribute('contenteditable') === 'true') {
      // Rich text editor - use keyboard shortcut to paste
      const tmpArea = await page.locator('textarea').first();
      if (await tmpArea.isVisible({ timeout: 2000 }).catch(() => false)) {
        await tmpArea.fill(email.body);
      } else {
        await page.keyboard.insertText(email.body);
      }
    } else {
      await bodyEditor.fill(email.body);
    }

    // Set sender name and email
    const senderNameInput = page.locator('input[name*="sender_name"], input[placeholder*="Sender name"]').first();
    if (await senderNameInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      await senderNameInput.fill(SENDER_NAME);
    }
    const senderEmailInput = page.locator('input[name*="sender_email"], input[name*="sender_address"], input[placeholder*="email"]').first();
    if (await senderEmailInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      await senderEmailInput.fill(SENDER_EMAIL);
    }

    // Save/confirm this step
    const stepSaveBtn = page.locator('button:has-text("Done"), button:has-text("Save"), button:has-text("Apply"), button:has-text("Next")').first();
    if (await stepSaveBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await stepSaveBtn.click();
      await page.waitForLoadState('networkidle');
    }

    console.log(`Email ${i + 1} configured`);
  }

  // STEP 3: Name and activate the automation
  const nameInput = page.locator('input[name*="name"], input[placeholder*="name"], h1[contenteditable]').first();
  if (await nameInput.isVisible({ timeout: 3000 }).catch(() => false)) {
    await nameInput.fill('Calculator Welcome Sequence');
  }

  // Click "Activate" or "Save and Activate"
  const activateBtn = page.locator('button:has-text("Activate"), button:has-text("activate")').first();
  if (await activateBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
    await activateBtn.click();
    console.log('Automation activated!');
  } else {
    // Try saving first, then activating
    const saveBtn = page.locator('button:has-text("Save")').first();
    await saveBtn.click();
    await page.waitForLoadState('networkidle');
    console.log('Automation saved (manual activation needed)');
  }

  // Verify - take screenshot
  await page.screenshot({ path: '/tmp/mailpoet-automation-setup.png', fullPage: true });
  console.log('Screenshot saved to /tmp/mailpoet-automation-setup.png');
  console.log('AIJ-315: MailPoet automation setup complete');
}

module.exports = { run };
