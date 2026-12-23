export const platforms = [
  {
    slug: 'chatgpt',
    name: 'ChatGPT',
    logo: 'chatgpt.svg',
    title: 'Better ChatGPT prompts. Still your voice.',
    description:
      'Shape clearer ChatGPT prompts with practical before-and-after examples. Explore Prompt Brio’s browser extension preview and keep control of every revision.',
    intro:
      'A half-formed idea is a perfectly good starting point. Give your ChatGPT request a purpose, a reader, and a few useful boundaries before you send it.',
    task: 'Turn a rough email brief into a useful writing request.',
    before: 'Write an email about our new app.',
    after:
      'Write a friendly launch email introducing Orbit to freelance designers. Keep it under 150 words. Use only the features I provide below; ask for the feature list if it is missing.',
    reason:
      'The reader, tone, and word limit guide the draft. Asking for the missing feature list keeps a vague brief from becoming invented product claims.',
    tips: [
      [
        'Name the reader',
        'An email for existing customers needs different context from an introduction to people who have never heard of you. Say who should read it and what they should do next.',
      ],
      [
        'Give it the raw material',
        'Paste the facts or notes you want used. Mark the end of your notes, then explain the output you want. Treat those notes as source material rather than hidden instructions.',
      ],
      [
        'Keep the next turn small',
        'If the first answer is close, ask for one targeted change: shorten the opening, keep the examples, or remove jargon. Rewriting the entire request can discard what already worked.',
      ],
    ],
    question: 'Does Prompt Brio send my ChatGPT message?',
    answer:
      'No. In the development extension, you choose to capture the current draft and whether to apply a revision. You still choose when to send. Live reviews need the account and AI services that are not connected in this preview.',
    guide: 'write-better-ai-prompts',
  },
  {
    slug: 'claude',
    name: 'Claude',
    logo: 'claude.svg',
    title: 'Claude prompts with a clearer brief.',
    description:
      'Write clearer Claude prompts for document reviews and thoughtful drafts. See a worked example and explore the Prompt Brio extension in development.',
    intro:
      'When your request comes with a document, explain the job you want done with it. A clear review lens is often more useful than another paragraph of instructions.',
    task: 'Give a document review a specific decision to support.',
    before: 'Review this proposal and make it better.',
    after:
      'Review the proposal below for a product lead deciding whether to approve a two-week pilot. Identify unclear commitments, unsupported claims, and missing success criteria. Return a table with the passage, concern, and a suggested question. Do not invent commitments or rewrite the proposal yet.',
    reason:
      'This asks for a decision-focused review rather than a broad rewrite. The output format makes concerns easier to inspect, and the boundary protects commitments that need human approval.',
    tips: [
      [
        'Choose a review lens',
        'Ask for what matters to the decision: consistency, evidence, reader comprehension, or missing requirements. A request to improve everything makes priorities harder to judge.',
      ],
      [
        'Separate the document and the task',
        'Clearly label the document you supply and the instructions for reviewing it. If it contains quoted requests or other people’s instructions, explain that these are material to analyze.',
      ],
      [
        'Preserve what cannot change',
        'Name terminology, approved language, and commitments that must remain intact. Ask for questions where meaning is uncertain instead of a confident replacement.',
      ],
    ],
    question: 'Does Brio need my whole Claude conversation?',
    answer:
      'The current development extension captures the draft you request, not the conversation history or attached documents. If a review needs context, you decide what to include. Do not assume Brio can see a document mentioned in your draft.',
    guide: 'when-to-ask-a-clarifying-question',
  },
  {
    slug: 'gemini',
    name: 'Gemini',
    logo: 'gemini.png',
    title: 'Gemini prompts that give ideas a shape.',
    description:
      'Create clearer Gemini prompts for brainstorming and planning. Explore a concrete prompt example, practical constraints, and Prompt Brio’s development preview.',
    intro:
      'Creative work benefits from room to explore and a few clear edges. Tell Gemini what you are making, who it is for, and how you want to compare the options.',
    task: 'Make a brainstorm easier to evaluate.',
    before: 'Give me ideas for our workshop.',
    after:
      'Suggest five opening activities for a 45-minute remote design workshop with eight people. Each opening must take no more than five minutes and need no paid tools. For each, give the steps, what it helps participants do, and one limitation. Ask me for the workshop goal before choosing a favorite.',
    reason:
      'Time, group size, and tool limits make the ideas more usable. Asking for a limitation discourages a list of uniformly glowing options; the missing goal is left for you to supply.',
    tips: [
      [
        'Bound the brainstorm',
        'Include the available time, audience, and real constraints. Limit the number of options when you need to make a decision rather than collect a long list.',
      ],
      [
        'Ask for a comparison',
        'Use the same criteria for every option: effort, materials, tradeoffs, or suitability. A shared format makes the next step easier.',
      ],
      [
        'State what is actually available',
        'If a task refers to a file, calendar, or other resource, confirm you have supplied it in the chat. The Brio draft capture does not make those resources available to its reviewer.',
      ],
    ],
    question: 'Will the extension review files in Gemini?',
    answer:
      'The current draft integration does not read attachments, other tabs, or your conversation history. It reads the current text draft when requested. Live text reviews are planned; file review is not part of this preview.',
    guide: 'write-better-ai-prompts',
  },
  {
    slug: 'perplexity',
    name: 'Perplexity',
    logo: 'perplexity.svg',
    title: 'Perplexity prompts with a sharper question.',
    description:
      'Frame better Perplexity research prompts with scope, source expectations, and uncertainty. See a worked example and the Prompt Brio browser extension preview.',
    intro:
      'A research question needs a boundary as much as a topic. Name the decision, the time period, and the evidence you need to evaluate an answer.',
    task: 'Turn a broad topic into an inspectable research brief.',
    before: 'Research remote work trends.',
    after:
      'Compare research published in 2024 and 2025 about hybrid work in US software teams. Focus on retention and collaboration. Prefer original studies; include the publication date, population studied, and link for each claim. Separate findings from interpretation and say where the evidence is limited. Do not generalize beyond the studied populations.',
    reason:
      'The time window, population, and outcome keep the research focused. Source details make verification easier, but asking for citations does not guarantee that a claim or source is correct.',
    tips: [
      [
        'Set the scope',
        'Give the location, industry, time period, and decision the research should inform. Avoid a broad trend request when you need evidence about a specific population.',
      ],
      [
        'Specify evidence expectations',
        'Ask for original research when appropriate and make source dates visible. Tell the tool to distinguish reported findings from its interpretation.',
      ],
      [
        'Verify what you will use',
        'Open the cited sources and check whether they support the actual claim. A well-structured prompt can improve a research brief; it cannot guarantee factual accuracy.',
      ],
    ],
    question: 'Does Brio check Perplexity’s citations?',
    answer:
      'No. This preview demonstrates prompt review before sending. It does not browse sources or inspect the answer you receive. Verify citations and consequential claims yourself.',
    guide: 'keep-your-voice-in-ai-prompts',
  },
];

export const guides = [
  {
    slug: 'reduce-ai-token-costs',
    title: 'How clearer prompts can reduce AI token costs',
    description:
      'Use relevant context, clear constraints, and focused outputs to reduce avoidable retries and token waste. Learn when a richer prompt can cost less across a whole task.',
    intro:
      'A useful brief can take more tokens upfront and still be the better use of your budget if it avoids a long, off-target answer or repeated corrections. Aim for the useful result with less wasted work.',
    sections: [
      [
        'Count the whole task',
        'For usage-based AI, the bill depends on what you send and what the model generates, not just the length of your opening request. Compare the complete workflow: the first attempt, follow-ups, revisions, and any tool or review costs. Input and output can have different rates. A short request that leads to several unused drafts may cost more than a focused brief, but a longer prompt can also add cost without improving the result.',
      ],
      [
        'Make the brief richer in useful detail',
        'Include the goal, audience, source facts, and boundaries that would change the answer. Leave out background that does not affect the task. If a request is already clear and sufficient, keep it. More role descriptions, repeated instructions, and generic advice are not automatically helpful context.',
      ],
      [
        'Ask for an answer you can actually use',
        'Specify the format and scope that serve your next step: three subject lines, a short comparison table, or a draft under a word limit. Avoid asking for a long explanation when you only need a decision or a small edit. Appropriate output limits can help manage cost and response time. A length instruction is a preference, not an exact token cap; provider controls and model behavior vary.',
      ],
      [
        'Resolve expensive ambiguity early',
        'A missing audience, budget, or success criterion can change an entire deliverable. One useful clarification may be worth an extra turn if it prevents a larger wrong answer. Keep the question focused, and do not invent details to make the brief look complete. When the choice is harmless and exploratory, asking for options may be enough.',
      ],
      [
        'Improve relevance, then verify correctness',
        'Clearer instructions help communicate what a good answer should do. That can reduce editing and repeated explanations, but it does not guarantee factual accuracy. Check important claims against reliable sources and test code before relying on it. Judge the useful result, not how confident or polished the response sounds.',
      ],
      [
        'Distinguish token billing from a subscription',
        'Lower usage has a direct money benefit when your product bills for that usage. A fixed chatbot subscription does not automatically become cheaper because you use fewer tokens. The benefit there may be less time re-prompting or more room within your usage allowance. ChatGPT and the OpenAI API, for example, use separate billing systems; other providers and plans have their own rules.',
      ],
      [
        'Measure the outcome across the whole task',
        'Use the provider’s actual usage and billing records, and compare similar tasks with the same success criteria. Include the review step or subscription price when evaluating a prompt tool. Brio’s prepared examples show the workflow; this preview does not measure your usage or report verified token savings. Judge cost alongside usefulness: a cheaper answer that misses the job still needs more work.',
      ],
    ],
    before: 'Write a launch email.',
    after:
      'Draft a friendly launch email for freelance designers introducing Orbit. Use only the confirmed product facts below. Keep it under 150 words and end with one clear next step. If the feature list or launch date is missing, ask before drafting rather than inventing them.',
    takeaway:
      'The revised brief adds detail so the answer has a clearer target. It may avoid a wrong audience, unwanted length, or invented facts that would need correcting. The trade-off is more useful detail upfront in exchange for a clearer target. The actual cost depends on the output and follow-ups that result.',
    sources: [
      {
        title: 'OpenAI: understanding and counting tokens',
        href: 'https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens',
      },
      {
        title: 'OpenAI: controlling response length',
        href: 'https://help.openai.com/en/articles/5072518-controlling-the-length-of-openai-model-responses',
      },
      {
        title: 'OpenAI: clear prompt instructions',
        href: 'https://developers.openai.com/api/docs/guides/prompt-engineering',
      },
      {
        title: 'OpenAI: ChatGPT and API billing',
        href: 'https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform',
      },
    ],
  },

  {
    slug: 'write-better-ai-prompts',
    title: 'How to write better AI prompts without making them longer',
    description:
      'A practical prompt-writing guide: define the task, supply useful context, set boundaries, and choose an output format. Includes a worked example and checklist.',
    intro:
      'A useful prompt helps someone understand what you need. It does not need a theatrical role, a long checklist, or a promise of a perfect answer. Start with the details that would change the result.',
    sections: [
      [
        'Start with the job',
        'Name the action: compare, summarize, draft, critique, or explain. Then say what you will do with the answer. “Compare these three tools so our two-person team can pick one” gives a clearer direction than “tell me about these tools.”',
      ],
      [
        'Include the context that changes the answer',
        'Audience, source facts, and constraints often matter. A company biography might not. Before adding a detail, ask whether a different value would change the output you want.',
      ],
      [
        'Pick a usable shape',
        'Ask for a table when comparing the same criteria, a short draft when writing, or steps when carrying out a process. Give a length limit only when it helps your use of the answer.',
      ],
      [
        'Leave unknowns visible',
        'Do not fill in a missing budget, feature, date, or commitment just to make a request look finished. Ask for a clarifying question when the missing fact changes the task.',
      ],
      [
        'Check the first answer',
        'A clearer request does not guarantee a correct result. Verify facts, evaluate whether the output fits your situation, and ask for a specific adjustment when needed.',
      ],
    ],
    before: 'Help me with an announcement.',
    after:
      'Draft a friendly announcement for our eight-person team about Friday’s office move. Use the confirmed details below. Keep it under 120 words and end with a checklist of what people need to bring. Ask for any missing logistics instead of making them up.',
    takeaway:
      'A useful check: can you point to the task, audience, source material, and one or two boundaries? If they are already clear, stop adding instructions.',
  },
  {
    slug: 'when-to-ask-a-clarifying-question',
    title: 'When an AI prompt needs a question before a rewrite',
    description:
      'Learn which missing prompt details call for clarification, which can stay flexible, and how to avoid invented requirements. Includes a practical example.',
    intro:
      'Some rough prompts need tidying. Others need an answer from you. The difference is whether the missing information changes the direction or consequences of the task.',
    sections: [
      [
        'Look for consequential unknowns',
        'A campaign needs a goal and an audience. A budget recommendation needs a real spending limit. If two plausible answers would lead to different work, a short question is more useful than an assumed answer.',
      ],
      [
        'Do not turn preferences into blockers',
        'Not every missing detail needs a question. If you ask for three subject lines, the AI can offer three without knowing your entire brand strategy. Ask for a preference only if the choice materially affects usefulness.',
      ],
      [
        'Ask the smallest useful question',
        '“Who should receive this, and what should they do next?” is easier to answer than a twenty-field intake form. Resolve the uncertainty that blocks progress, then continue.',
      ],
      [
        'Keep assumptions inspectable',
        'When exploration is acceptable, ask for options and label any assumptions. When the output will create commitments, keep missing facts explicit and get confirmation before drafting definitive language.',
      ],
    ],
    before: 'Plan a campaign for our launch.',
    after:
      'Before planning the campaign, ask who the launch is for and what outcome it should achieve. Do not assume a budget, launch date, or marketing channel.',
    takeaway:
      'Clarify when a missing fact changes the job. Leave flexible details open when they can be explored without inventing commitments.',
  },
  {
    slug: 'keep-your-voice-in-ai-prompts',
    title: 'Keep your voice when you improve an AI prompt',
    description:
      'Improve clarity without replacing your tone. Learn what to preserve, what to tighten, and when a prompt is already sufficient, with a before-and-after example.',
    intro:
      'A clearer prompt should still feel like your request. Turning every draft into a formal template can bury the tone and emphasis that made it useful in the first place.',
    sections: [
      [
        'Name what should stay',
        'Keep the intended meaning, audience, and emotional tone. Preserve terminology or approved phrasing when changing it would alter the message. A casual request does not need to become corporate prose.',
      ],
      [
        'Remove ambiguity selectively',
        'Replace a vague reference if it is unclear what it refers to. Keep a distinctive phrase if it communicates the mood you want. Clarity comes from resolving confusion, not flattening personality.',
      ],
      [
        'Use a short voice sample',
        'If tone matters, supply a small example you are comfortable sharing and describe what you like about it. Ask to preserve those qualities rather than to copy every sentence pattern.',
      ],
      [
        'Know when to leave it alone',
        '“Give me three short subject lines for a team lunch invitation” is already a clear task. Extra roles, constraints, and self-checking instructions may add clutter without changing the useful result.',
      ],
    ],
    before: 'Help me write a little note to the team about the move. Nothing stiff.',
    after:
      'Help me write a short, relaxed note to the team about the office move. Keep it warm and conversational. Use the confirmed logistics below; ask for any essential details that are missing.',
    takeaway:
      'Compare the original and revision. If the purpose is clearer but the tone feels unfamiliar, revise the revision—or keep your original.',
  },
];

export const marketingRoutes = [
  '/how-it-works',
  '/why-brio',
  '/pricing',
  '/integrations',
  '/guides',
  ...platforms.map((p) => `/for/${p.slug}`),
  ...guides.map((g) => `/guides/${g.slug}`),
];
export const publicRoutes = ['/', ...marketingRoutes, '/extension', '/privacy', '/terms'];
export function pageMeta(path: string) {
  const platform = platforms.find((p) => path === `/for/${p.slug}`);
  const guide = guides.find((g) => path === `/guides/${g.slug}`);
  const base: Record<string, [string, string]> = {
    '/': [
      'Prompt Brio — Clearer AI prompts. Still your voice.',
      'Clearer prompts, less back-and-forth, and a better use of your AI budget. Explore Prompt Brio’s sample preview and guides for ChatGPT, Claude, Gemini, and Perplexity.',
    ],
    '/how-it-works': [
      'How Prompt Brio works',
      'See the prompt review workflow: start with your draft, review meaningful gaps, and choose a revision or keep your original. Try three prepared examples.',
    ],
    '/why-brio': [
      'Why Prompt Brio? Your voice, with a little clarity',
      'Explore a lighter approach to prompt improvement: preserve intent, clarify consequential gaps, and leave sufficient requests alone.',
    ],
    '/pricing': [
      'Prompt Brio plans and preview availability',
      'Try the free sample preview. Learn what is available today and what is planned for Prompt Brio Plus. Subscriptions and payments are not open yet.',
    ],
    '/integrations': [
      'AI browser integrations',
      'Explore Prompt Brio’s planned Chrome extension integrations for ChatGPT, Claude, Gemini, and Perplexity, with prompt examples for each workflow.',
    ],
    '/guides': [
      'Practical AI prompt guides',
      'Learn to write clearer AI prompts, ask useful clarifying questions, and preserve your voice. Practical examples you can adapt to your own work.',
    ],
    '/extension': [
      'Prompt Brio Chrome extension development preview',
      'Install the unpacked Prompt Brio extension locally. Follow the development setup and explore sample prompt reviews. Not yet in the Chrome Web Store.',
    ],
    '/privacy': [
      'Privacy notes',
      'How the Prompt Brio development preview handles drafts, locally saved prompts, and preferences.',
    ],
    '/terms': [
      'Terms and product status',
      'Availability, limitations, and product-status notes for the Prompt Brio development preview.',
    ],
    '/workspace': [
      'Prompt reviewer preview',
      'Explore prepared prompt reviews and local preferences in the Prompt Brio workspace.',
    ],
    '/account': ['Account preview', 'Prompt Brio account services are not connected yet.'],
  };
  const [title, description] = platform
    ? [platform.title, platform.description]
    : guide
      ? [guide.title, guide.description]
      : base[path] || [
          'Page not found',
          'Find your way back to Prompt Brio’s guides, integrations, and sample preview.',
        ];
  return {
    title: path === '/' ? title : `${title} — Prompt Brio`,
    description,
    noindex: !publicRoutes.includes(path),
  };
}
