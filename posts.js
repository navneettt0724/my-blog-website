/* ==========================================================================
   NAVNEET'S JOURNAL — CONTENT & LINKS
   --------------------------------------------------------------------------
   This is the ONLY file you need to touch to update social links or publish
   a new thought. Save the file, refresh the browser, and you're live.
   ========================================================================== */


/* --------------------------------------------------------------------------
   1. SOCIAL LINKS
   --------------------------------------------------------------------------
   Replace the Instagram and X URLs below with your own profile links.
   Format to follow:
     Instagram : https://instagram.com/YOUR_USERNAME
     X (Twitter): https://x.com/YOUR_USERNAME

   These links are rendered automatically (with icons) in the About section
   and in the footer. The Portfolio URL is also used by every "Portfolio"
   button on the page. Keep the `icon` values as they are.
   -------------------------------------------------------------------------- */
const SOCIAL_LINKS = [
  {
    name: "Instagram",
    url: "https://www.instagram.com/navneettt07/",
    icon: "instagram"
  },
  {
    name: "X (Twitter)",
    url: "https://x.com/navneettt07",
    icon: "x"
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/navneettt07/",
    icon: "linkedin"
  },
  {
    name: "Portfolio",
    label: "Selected work",
    url: "https://personal-portfolio-navneet-eab6.vercel.app/",
    icon: "portfolio"
  }
];


/* --------------------------------------------------------------------------
   2. CATEGORIES
   --------------------------------------------------------------------------
   The order here is the order of the filter pills on the page.
   "All" must stay first. To add a category, add it to this list and use the
   exact same spelling in a post's `category` field.
   -------------------------------------------------------------------------- */
const CATEGORIES = [
  "All",
  "Mind Dump",
  "Life & Discipline",
  "Work & Learning",
  "Observations"
];


/* --------------------------------------------------------------------------
   3. BLOG POSTS
   --------------------------------------------------------------------------
   HOW TO ADD A NEW POST
   ---------------------
   Copy one block from `POSTS` below, paste it at the TOP of the list, and
   change the details. Newest posts can go anywhere — the site sorts them by
   date automatically.

   Required fields:
     title    : The headline of your note.
     category : Must match one of the categories above (except "All").
     date     : "YYYY-MM-DD" — used for the publish date and sorting.
     excerpt  : A short 1–2 line teaser shown on the card and reader header.
     content  : Your full note. Simple formatting is supported:

                  Blank line      → new paragraph
                  ## Heading      → section heading
                  > Quote         → pull quote
                  - Item          → bullet list
                  ---             → small divider
                  *italics*       → italic text
                  **bold**        → bold text

   Optional fields:
     id       : A unique short ID. If omitted, one is generated.
     slug     : URL-friendly title for the shareable link (#thought/slug).
                If omitted, it is generated from the title.
     readTime : Number of minutes. If omitted, it is calculated from content
                at roughly 200 words per minute.
     tags     : Extra keywords to make the note easier to find in search.
   -------------------------------------------------------------------------- */
const POSTS = [
  {
    id: "note-001",
    slug: "one-thing-at-a-time",
    title: "The quiet luxury of doing one thing at a time",
    category: "Life & Discipline",
    date: "2026-12-18",
    excerpt:
      "Somewhere between the tabs, the notifications and the noise, I forgot how to simply finish one thing. This is my attempt to remember.",
    tags: ["focus", "discipline", "slow living", "attention"],
    content: `
There is a particular kind of tiredness that comes from doing nothing and everything at once.

You know the drill. A video plays in one tab, a reel loops in another, the group chat keeps lighting up, and somewhere in the middle of all of it, you are supposed to be working on something. Three hours later, your battery is at eight percent, your eyes are dry, and you cannot name a single thing you finished.

For the longest time, I wore that chaos like a badge. I called it being busy. I called it hustling. I told myself that this was simply how my brain worked — always on, always jumping, always chasing the next shiny thing.

I am no longer convinced that was energy. I think it was mostly noise.

## The myth of the productive scramble

We confuse motion with progress because motion feels safer. Starting five things costs nothing. Finishing one thing asks something of you: your attention, your patience, your willingness to sit with the boring middle where the work actually happens.

Multitasking is mostly just switching tabs faster. Every time I jump from a draft to a message to a reel and back again, a tiny part of me stays behind in the last place. By evening, I am scattered across a dozen half-finished moments and wondering why I feel so drained.

> Attention is the only currency you spend without noticing the cost.

The real cost is not just time. It is depth. It is the difference between reading something and scrolling past it, between writing a paragraph that sounds like you and assembling one that merely sounds fine.

## What changed

I started with a rule so small it felt almost embarrassing: one thing at a time, for twenty-five minutes.

Phone in another room. One tab open. A glass of water and a notebook beside me. If an unrelated thought showed up, I wrote it on paper instead of chasing it down a rabbit hole. No music with lyrics. No "quick check" of anything.

The first few days were uncomfortable. Silence has a way of exposing how much you have been running from your own attention. But by the end of the first week, something shifted. I was finishing drafts. I remembered what I had read. Evenings felt longer, not because I did more, but because I was actually *there* for them.

## Discipline is quieter than motivation

I used to think discipline looked like a highlight reel: five a.m. alarms, cold showers, a colour-coded planner with perfect little ticks. Now I think it looks far more boring than that.

It looks like closing the extra tab. It looks like finishing the paragraph before checking your phone. It looks like repeating a small, unglamorous thing until it quietly becomes who you are.

A line I keep returning to is *keep grinding, keep hustling*. The older I get, the less I hear it as a call to sprint and the more I hear it as an invitation to stay. To keep showing up for the reps nobody claps for.

## A small practice for a loud world

You do not need a cabin in the mountains or a month off the internet. You need a boundary, not a dramatic life overhaul. Here is mine:

- One clear task before noon. Everything else waits.
- Phone in another room while writing or editing.
- A "later list" for every stray idea that knocks mid-task.
- One evening a week with no screens after dinner.

None of this is impressive. That is precisely the point. The quiet luxury is not in doing more. It is in finally being able to hear yourself think.

So tomorrow morning, before the world gets loud, I am going to do one thing. Just one. And then I will see what happens next.
`
  },
    {
    id: "note-002",
    slug: "the-honest-draft",
    title: "I deleted the polished draft and wrote the honest one",
    category: "Mind Dump",
    date: "2026-12-09",
    excerpt:
      "I spent two hours polishing a version of myself that did not exist. The moment I deleted it, this journal finally began.",
    tags: ["writing", "perfectionism", "voice", "creativity"],
    content: `
I had a draft sitting open for two hours. It was a good draft, technically. The sentences were clean. The points were arranged neatly, like chairs in a waiting room. It said things that sounded impressive and meant almost nothing.

I wrote it for an imaginary audience of people who might approve of me. By the second hour, I realised I had no idea who was speaking.

So I selected all of it and pressed delete.

## The performance we mistake for voice

Somewhere along the way, writing online started to feel like applying for a job you never wanted. Every thought needed a lesson. Every lesson needed a listicle. Every personal story had to end with a promotion, a lesson, a neat little bow.

We call it "building a personal brand." Most of the time, it is just a very elaborate way of hiding.

I am not against polish. I like a well-edited sentence as much as anyone. But there is a difference between editing your work and editing yourself out of it. One sharpens the thought. The other replaces it with something safer.

> You cannot edit your way into honesty. You can only begin there.

## What I actually wanted to write

I wanted a place where I could think in public without turning every thought into a product. A digital notebook where an idea could be half-formed and still allowed to exist. Where I could say, "I do not know yet," and let that be the whole ending.

That is a frightening thing to publish. Nuance does not perform well. Uncertainty does not get saved and shared. But the strange thing is, the less I tried to sound like someone worth listening to, the more the writing started to sound like me.

## Three rules for this space

1. **Write before I feel ready.** Readiness is usually just fear wearing a nice outfit.
2. **Keep the rough edges.** A thought that arrives with dirt on its shoes is more alive than one that has been scrubbed clean.
3. **Publish the true version.** Not every private detail belongs here, but everything that does belong should be true.

This journal is not a portfolio. It has no growth strategy. It is simply a room I am keeping open for the parts of my mind that do not fit neatly into a caption or a case study.

If you are reading this, thank you for being here. Pull up a chair. The thoughts are a little messy, but they are finally mine.
`
  },
//   {
//     id: "note-003",
//     slug: "editing-reels-taught-me-writing",
//     title: "What editing reels has taught me about writing",
//     category: "Work & Learning",
//     date: "2026-11-27",
//     excerpt:
//       "A hook is not a trick, and a cut is not a shortcut. After trimming footage frame by frame, I finally understand what good writing asks of us.",
//     tags: ["content creation", "editing", "writing", "storytelling", "reels"],
//     content: `
// Editing a reel is an exercise in ruthless honesty. The timeline does not care how much effort a shot took. If the frame does not hold attention, it goes. If the clip repeats what the previous one already said, it goes. If the ending arrives a second too late, you feel it immediately.

// Writing, I am learning, works the same way. It just lets you hide the cuts.

// ## The first three seconds are the first sentence

// Every reel lives or dies in its opening. On a phone screen, the viewer decides in a heartbeat whether to stay. So I spend a ridiculous amount of time on the first frame: the movement, the text, the sound, the question that makes someone pause.

// A first sentence does the same job. Not a throat-clearing introduction. Not "In today's fast-paced world." A real beginning — something that creates a small gap in the reader's mind that only the next line can close.

// Look at the difference:

// - **Warm-up:** "Social media has changed the way we communicate today."
// - **Hook:** "I deleted the app for thirty days. Here is what I did not miss."

// One asks for patience. The other earns it.

// ## Cut until it hurts, then cut once more

// My favourite part of editing is the moment a rough cut finally breathes. Usually that means it is shorter than I expected. A pause replaced by a jump cut. A sentence of explanation replaced by a look. A whole setup removed because the audience is smarter than we give them credit for.

// Writers have a word for this: revision. But I think "cutting" is more accurate. It hurts differently when you can see the timeline shrink. Do the same with a paragraph. Read it aloud. Any sentence that only exists to clear its throat can go.

// > If a line does not add something, it is taking something away.

// ## Pacing is a feeling before it is a rule

// In a video, pacing is rhythm: long shot, quick cuts, a beat of silence, then movement. On the page, it is sentence length. A few short lines make the reader lean in. A longer, winding sentence asks them to settle down and walk with you for a while.

// When a draft feels flat, I ask myself what kind of edit it needs. Sometimes the answer is motion — get to the point. Sometimes it is space — let the important line sit alone for a second before moving on.

// That is why I love whitespace in both formats. A pause is not empty. It is where the reader catches up.

// ## End on a frame people remember

// The best reels do not summarise themselves. They land on an image, a look, a final line that makes you want to watch it again. The worst ones keep talking until the feeling has nowhere left to go.

// I used to end everything with a summary. "So, to conclude…" Now I try to end with a turn: a small image, a question, a line that echoes the opening in a slightly different key.

// Editing taught me that restraint is not the absence of ideas. It is respect for the person on the other side of the screen. Whether they are watching a thirty-second video or reading a thousand-word essay, they are giving you something precious.

// They are giving you their attention. The least we can do is cut the parts that waste it.
// `
//   }
];
