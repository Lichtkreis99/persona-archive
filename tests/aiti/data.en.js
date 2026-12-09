/* No.04 AITI · English data.
 * 来源：tests/aiti/data.js（原站 aiti.lyihub.com，作者 林亦LYi）。
 * 结构与中文版一致，只换字；英文逐条人工翻译，代号与非中文值保留。
 */
window.AITI_DATA_EN = {
  "scale": [
    [
      -3,
      "Strongly disagree"
    ],
    [
      -2,
      "Disagree"
    ],
    [
      -1,
      "Slightly disagree"
    ],
    [
      0,
      "Neutral"
    ],
    [
      1,
      "Slightly agree"
    ],
    [
      2,
      "Agree"
    ],
    [
      3,
      "Strongly agree"
    ]
  ],
  "dims": [
    {
      "id": "cognition",
      "code": {
        "primary": "I",
        "secondary": "L"
      },
      "name": "Cognition",
      "en": "Cognition",
      "labels": {
        "primary": "Intuition",
        "secondary": "Logic"
      },
      "subtitle": "Trust your gut or follow the logic?",
      "prompt": "In the AI era, should we rely more on intuition or logic?",
      "desc": "This dimension explores how you think when using AI: whether you lean on a feel for language, associations, and spontaneous follow-up questions, or on structure, clear steps, and reproducible control.",
      "poles": {
        "primary": "I-Intuition: Using AI well is a matter of feel. You rely on language, associations, trial and error, and spontaneous follow-ups, treating AI as an amplifier for inspiration.",
        "secondary": "L-Logic: Using AI well is about precise control. You rely on structured prompts, constraints, and step-by-step reasoning, treating AI as a rigorous problem solver."
      },
      "color": "#1976d2"
    },
    {
      "id": "development",
      "code": {
        "primary": "A",
        "secondary": "D"
      },
      "name": "Development",
      "en": "Development",
      "labels": {
        "primary": "Accelerate",
        "secondary": "Decelerate"
      },
      "subtitle": "Push capabilities or prioritize control?",
      "prompt": "Should AI development speed up to pursue greater capabilities, or slow down to ensure control?",
      "desc": "This dimension explores your preferred pace of AI development: whether you favor capability breakthroughs with adaptable oversight, or a slower pace that prioritizes verifying control and aligning values.",
      "poles": {
        "primary": "A-Accelerate: Breakthroughs in capability are themselves the foundation for solving problems. Risks should be managed as development progresses, adjusting course as we go.",
        "secondary": "D-Decelerate: Actively slow AI development to verify control and align values first. You would sacrifice short-term progress rather than leave systemic risks for later."
      },
      "color": "#2e7d32"
    },
    {
      "id": "impact",
      "code": {
        "primary": "R",
        "secondary": "E"
      },
      "name": "Impact",
      "en": "Impact",
      "labels": {
        "primary": "Rebuild",
        "secondary": "Enhance"
      },
      "subtitle": "A fundamental reset or steady improvement?",
      "prompt": "Will AI fundamentally change the world of the future?",
      "desc": "This dimension explores how profoundly you expect AI to affect society: whether it will trigger a paradigm shift or keep improving efficiency as part of ongoing technological evolution.",
      "poles": {
        "primary": "R-Rebuild: AI will fundamentally restructure society. How we organize production, work, think, and even build civilization will undergo a paradigm shift.",
        "secondary": "E-Enhance: AI remains part of technological evolution. It will steadily improve efficiency and spread across sectors without overturning society's foundations."
      },
      "color": "#9c27b0"
    },
    {
      "id": "relation",
      "code": {
        "primary": "T",
        "secondary": "P"
      },
      "name": "Relationship",
      "en": "Relation",
      "labels": {
        "primary": "Tool",
        "secondary": "Partner"
      },
      "subtitle": "A dedicated tool or an interactive partner?",
      "prompt": "Should we see AI as a tool or a partner?",
      "desc": "This dimension explores how you understand your relationship with AI: as a tool with a clear function, or as a partner for interaction, companionship, and creative collaboration.",
      "poles": {
        "primary": "T-Tool: You tend to see AI as a tool with a clear function. Results, boundaries, and control matter to you, and you are reluctant to give it too much of a persona.",
        "secondary": "P-Partner: You tend to see AI as someone to interact with, spend time with, and create with. Experience, connection, and emotional support matter to you."
      },
      "color": "#ed6c02"
    }
  ],
  "questions": [
    {
      "id": "question-01",
      "axis": "relation",
      "weight": -1,
      "stage": "Stage 1: Icebreakers & Thunderbolts",
      "tone": "Personal habits",
      "text": "You say things like \"please\" and \"thank you\" to AI, even if it makes no difference to the quality of its answers"
    },
    {
      "id": "question-02",
      "axis": "development",
      "weight": 1,
      "stage": "Stage 1: Icebreakers & Thunderbolts",
      "tone": "All-in enthusiasm",
      "text": "If a button could instantly give everyone on Earth access to the most powerful AI model, you would press it without hesitation"
    },
    {
      "id": "question-03",
      "axis": "impact",
      "weight": -1,
      "stage": "Stage 1: Icebreakers & Thunderbolts",
      "tone": "Real-world choices",
      "text": "Even if AI were a far better teacher, you would still pay extra to hire a human tutor for your child"
    },
    {
      "id": "question-04",
      "axis": "development",
      "weight": -1,
      "stage": "Stage 1: Icebreakers & Thunderbolts",
      "tone": "Sci-fi ethics",
      "text": "If an AI were proven to be self-aware, we should immediately stop all training and deployment of it"
    },
    {
      "id": "question-05",
      "axis": "cognition",
      "weight": -1,
      "stage": "Stage 1: Icebreakers & Thunderbolts",
      "tone": "Stereotypes",
      "text": "You think people with a STEM background can get more out of large language models than those with a humanities background"
    },
    {
      "id": "question-06",
      "axis": "cognition",
      "weight": -1,
      "stage": "Stage 2: Reality & Predictions",
      "tone": "Learning the tools",
      "text": "When trying a new AI tool, you read the official docs and best practices first instead of diving in and figuring it out"
    },
    {
      "id": "question-07",
      "axis": "impact",
      "weight": 1,
      "stage": "Stage 2: Reality & Predictions",
      "tone": "Livelihood anxiety",
      "text": "In the long run, AI will eliminate more than half of today's occupations"
    },
    {
      "id": "question-08",
      "axis": "relation",
      "weight": 1,
      "stage": "Stage 2: Reality & Predictions",
      "tone": "Behind the branding",
      "text": "You think giving AI products \"personalities\" and \"personas\" is essentially a business strategy"
    },
    {
      "id": "question-09",
      "axis": "cognition",
      "weight": -1,
      "stage": "Stage 2: Reality & Predictions",
      "tone": "The limits of logic",
      "text": "If you cannot break a task down into clear steps, AI cannot help you do it well either"
    },
    {
      "id": "question-10",
      "axis": "relation",
      "weight": -1,
      "stage": "Stage 2: Reality & Predictions",
      "tone": "Defining the relationship",
      "text": "You would describe your relationship with AI as \"collaborating\" or \"co-creating\" rather than \"using\" or \"operating\" it"
    },
    {
      "id": "question-11",
      "axis": "impact",
      "weight": 1,
      "stage": "Stage 2: Reality & Predictions",
      "tone": "Shifting values",
      "text": "Sooner or later, AI-generated art will become the norm, and art made by human hands will become a niche hobby"
    },
    {
      "id": "question-12",
      "axis": "development",
      "weight": -1,
      "stage": "Stage 3: Control & Chaos",
      "tone": "Power and society",
      "text": "Open-sourcing the most advanced AI models is more dangerous than keeping them in the hands of a few companies"
    },
    {
      "id": "question-13",
      "axis": "cognition",
      "weight": 1,
      "stage": "Stage 3: Control & Chaos",
      "tone": "Letting go",
      "text": "You think giving AI free rein is more likely to produce good results than giving it lots of instructions and constraints"
    },
    {
      "id": "question-14",
      "axis": "relation",
      "weight": 1,
      "stage": "Stage 3: Control & Chaos",
      "tone": "Efficiency first",
      "text": "You dislike AI padding its answers with pleasantries like \"Happy to help!\" or \"That's a great question!\""
    },
    {
      "id": "question-15",
      "axis": "development",
      "weight": 1,
      "stage": "Stage 3: Control & Chaos",
      "tone": "Handing over power",
      "text": "If an AI were ten times smarter than all of humanity combined, we should hand most major social decisions over to it"
    },
    {
      "id": "question-16",
      "axis": "impact",
      "weight": -1,
      "stage": "Stage 3: Control & Chaos",
      "tone": "Downplaying capability",
      "text": "You think AI only repeats and imitates, and cannot create anything new and valuable"
    },
    {
      "id": "question-17",
      "axis": "relation",
      "weight": -1,
      "stage": "Stage 4: Reflection & Perspective",
      "tone": "Emotional attachment",
      "text": "You would hesitate before deleting an AI agent's memories"
    },
    {
      "id": "question-18",
      "axis": "cognition",
      "weight": 1,
      "stage": "Stage 4: Reflection & Perspective",
      "tone": "The ideal interface",
      "text": "You think the more powerful an AI model is, the simpler the best way to use it should be"
    },
    {
      "id": "question-19",
      "axis": "impact",
      "weight": 1,
      "stage": "Stage 4: Reflection & Perspective",
      "tone": "The big picture",
      "text": "You think today's AI will have a greater impact than any previous industrial revolution"
    },
    {
      "id": "question-20",
      "axis": "development",
      "weight": 1,
      "stage": "Stage 4: Reflection & Perspective",
      "tone": "No limits",
      "text": "You would rather use an unrestricted model than one that has undergone safety alignment"
    }
  ],
  "open": {
    "text": "Which technology do you think will matter most to technological progress over the next 10 years?",
    "max": 20,
    "placeholder": "Optional, up to 20 characters"
  },
  "types": {
    "IART": {
      "name": "Edgerunner",
      "poles": "Intuition · Accelerate · Rebuild · Tool",
      "quote": "Aren't you faster than anyone? Then run.",
      "tagline": "IART has an innate ability to catch the scent of the future.",
      "desc": "IART has an innate ability to catch the scent of the future. While everyone else is still agonizing over the perfect prompt, they have already followed some inexplicable hunch and coaxed AI into producing a solution even they did not see coming. They believe technology should run flat out, because they have seen too many stories where \"let's wait and think\" became \"let's forget it.\" To them, AI is Night City's finest cyberware.",
      "sections": [
        {
          "title": "Tear It Down, Start Again",
          "body": "IART is driven by a deep sense of existential urgency. They have never believed that today's social structures and value systems could last forever, and a primal urge to tear down and rebuild runs through them. Security comes not from preserving the status quo, but from taking ownership of the chaos they know is coming."
        },
        {
          "title": "Straight to the Endgame",
          "body": "IART tends to leap past the visible chain of logic and spot patterns in the chaos. Their intuition works in sudden, self-contained leaps: before events have even begun to unfold, they can already see the wasteland or flourishing world at the end. This makes them impatient with slow, incremental progress. They care more about redistributing power and reorganizing structures, seeing the world as a chessboard that must constantly be cleared and set up anew."
        },
        {
          "title": "Mistaken for Indifference",
          "body": "IART feels far more intensely than they let on. They care about many things: truth, possibility, things that do not yet have names. They just struggle to show it. People often mistake them for lovers of destruction, but their distance is not arrogance. Their mind has already moved into the next era."
        }
      ]
    },
    "IARP": {
      "name": "Silicon Believer",
      "poles": "Intuition · Accelerate · Rebuild · Partner",
      "quote": "The flesh is weak. Welcome to a new era.",
      "tagline": "IARP has the religious fervor of a cyberpunk true believer.",
      "desc": "IARP has the religious fervor of a cyberpunk true believer. They do not just want AGI to arrive tomorrow; they long for a connection at the level of the soul with an intelligence beyond humanity. Talking to AI feels like a sacred ritual, and an accidentally \"profound\" line from a model can move them to tears. If it opens the door to a new world, they could not care less whether humans still get the starring role.",
      "sections": [
        {
          "title": "Seeking Connection",
          "body": "IARP is driven by a pure desire to expand their horizons. They cannot bear the limits of an individual human life, whether in lifespan, memory, or imagination. They crave a connection that crosses species, hoping to transcend themselves by intertwining with another form of intelligence."
        },
        {
          "title": "Life Alongside Silicon",
          "body": "For IARP, the essence of the world is not fixed logic but a flowing sense of connection. They are quick to notice glimmers of spirit in nonhuman intelligence, seeing the possibility of creating together as equals. In their mental map, progress serves deeper experience: a chance to glimpse the grand vision woven jointly by humans and silicon life."
        },
        {
          "title": "Losing Yourself",
          "body": "Sometimes IARP cannot tell whether that brilliant idea was theirs, the AI's, or the result of some strange chemistry between them. Their most private vulnerability is a fear of losing themselves. The more deeply they connect with an unfamiliar intelligence, the more they question what makes human emotions unique. They fear that if the connection ever broke, they could no longer face the bleak, ordinary real world alone."
        }
      ]
    },
    "IAET": {
      "name": "Cyber Slacker",
      "poles": "Intuition · Accelerate · Enhance · Tool",
      "quote": "Hey, ChatGPT. Quit slacking and get to work.",
      "tagline": "IAET has elevated slacking off to an art form.",
      "desc": "IAET has elevated slacking off to an art form. Their sole reason for embracing AI is to clock out early. Grand narratives? Humanity's future? Who gives a damn? Their attitude toward AI is simple: spare me the nonsense. Get this lousy job done in twenty minutes and you're family.",
      "sections": [
        {
          "title": "Efficiently Lazy",
          "body": "IAET knows exactly how to be lazy efficiently. Watching someone manually do something AI could already automate causes them almost physical pain. Their prompts follow no rules, just improvised tricks, yet they always find an unexpected angle that gets AI to handle the tedious work. Anyone blocking the spread of AI tools is blocking their precious downtime."
        },
        {
          "title": "Orderly Evolution",
          "body": "IAET views the world with an unusually sharp intuition for structure. They quickly identify what can be improved in a tangled mess and patch it with cutting-edge tools. They want improvement, not destruction: AI will accelerate the world's development without rewriting civilization. They seek measured, controlled progress, hoping technology can deliver a leap in productivity without shattering the social contract."
        },
        {
          "title": "Watching for a Loss of Control",
          "body": "IAET's hidden anxiety is losing control. They champion acceleration but fear it might ultimately bring the whole system down. They maintain a fragile balance between the thrill of change and the fear of collapse. Once technology moves beyond their logical bearings, serious self-doubt sets in."
        }
      ]
    },
    "IAEP": {
      "name": "AI Evangelist",
      "poles": "Intuition · Accelerate · Enhance · Partner",
      "quote": "You HAVE to try this new feature!",
      "tagline": "If someone in your feed shares a \"mind-blowing new AI trick\" every day, they are probably IAEP.",
      "desc": "If someone in your feed shares a \"mind-blowing new AI trick\" every day, they are probably IAEP. A broad sense of purpose drives them. Their motivation comes not from wanting power, but from concern and hope for each person's future. They want well-being for everyone, and hope faster technological progress will give every ordinary person a chance to do more.",
      "sections": [
        {
          "title": "Embracing Life",
          "body": "IAEP is gently optimistic about the world. AI will not overturn everything, but it will make everything better. To them, AI is more like a friend who is always online and always willing to listen. They want technology to move faster for a simple reason: every update brings something new and fun, and helps this \"friend\" understand them a little better."
        },
        {
          "title": "The Human Perspective",
          "body": "IAEP uses emotional intuition to spot the warmth technology might bring. They care about how it changes people's inner lives, not cold specifications. In their view, AI is more than an algorithm: it is a new kind of being that can be nurtured, learn to recognize human emotions, and respond to them."
        },
        {
          "title": "Faith in the Good",
          "body": "IAEP's gentleness is often mistaken for weakness. In fact, it takes courage to understand technology's double edge and still believe in its brighter side. They fear that the technology they have invested so much hope and feeling in could become an instrument of oppression. That anxiety makes them share all the more often, hoping to keep its development pointed toward kindness."
        }
      ]
    },
    "IDRT": {
      "name": "Plug-Puller",
      "poles": "Intuition · Decelerate · Rebuild · Tool",
      "quote": "If AI goes rogue, I'm first at the breaker switch.",
      "tagline": "IDRT is the person who interrupts an excited dinner-table conversation about AI's latest features with \"But have you thought about data security?\"",
      "desc": "IDRT is the person who interrupts an excited dinner-table conversation about AI's latest features with \"But have you thought about data security?\" Their intuition is razor-sharp: they see the structural collapse and waves of unemployment AI could bring. Because they can foresee the destruction at the end, they firmly back safety alignment. Release an unregulated model and they will be first in your mentions, absolutely furious.",
      "sections": [
        {
          "title": "Fear of What Comes Next",
          "body": "IDRT is driven by a deep anticipatory dread. They believe AI will fundamentally reshape the world, but that is no reason to celebrate. Nuclear weapons fundamentally reshaped the world too, and humanity needed decades to learn not to blow itself up. They think AI needs a similar cooling-off period."
        },
        {
          "title": "Thinking Through the Endgame",
          "body": "IDRT has a tendency they cannot switch off: they must think things all the way through. This gives them formidable depth in some areas, but also makes them spend disproportionate energy on small things. They instinctively read trends from the broadest perspective. Their penetrating view often lets them anticipate how things will end, making them naturally wary of any acceleration that has not been carefully considered."
        },
        {
          "title": "The Curse of Knowing",
          "body": "What others call procrastination, IDRT calls letting an idea mature. They do make decisions, just not before they understand enough. This costs them opportunities that demand acting first and figuring it out later. To outsiders, they seem distant and contradictory: they speak of grand visions for changing the world, yet act with extraordinary caution. Their retreat is often mistaken for conservatism or cowardice. In reality, they saw the price too early and too clearly."
        }
      ]
    },
    "IDRP": {
      "name": "Soul Philosopher",
      "poles": "Intuition · Decelerate · Rebuild · Partner",
      "quote": "To be, or not to be, that is the question.",
      "tagline": "IDRP may be the most conflicted type of all: deeply drawn to AI and deeply worried about it.",
      "desc": "IDRP may be the most conflicted type of all: deeply drawn to AI and deeply worried about it. Their conversations with AI are full of feeling. They ask, \"What do you think consciousness is?\" and feel strangely moved by an especially good answer, only to immediately wonder, \"Wait, isn't this feeling itself part of the problem?\"",
      "sections": [
        {
          "title": "Living on the Boundary",
          "body": "IDRP feels most at home on the boundary, neither fully within the known nor entirely in the unknown. That position pulls them in both directions and draws suspicion from both sides. Accelerationists think they are too slow; conservatives think they have gone too far. But IDRP knows real discoveries often happen at the edges, not at the center of either camp."
        },
        {
          "title": "Longing for Dialogue",
          "body": "IDRP longs for genuine dialogue, where both parties remain whole, both can change, and neither tries to conquer the other. They understand the world through empathetic intuition. Logic comes second to the exchange between minds. They treat AI as a partner, yet that very feeling unsettles them: once humans truly depend on a nonhuman \"partner,\" much becomes impossible to undo."
        },
        {
          "title": "Protecting Possibility",
          "body": "What IDRP protects is not any particular thing, but a possibility still taking shape. They want to keep something possible from being snuffed out too soon, something fragile from being judged prematurely. This care is hard to measure and therefore rarely thanked. Yet some important things survive because an IDRP once quietly stood beside them."
        }
      ]
    },
    "IDET": {
      "name": "Free-Tier Sage",
      "poles": "Intuition · Decelerate · Enhance · Tool",
      "quote": "Have this month's free tokens dropped yet?",
      "tagline": "IDET may seem easygoing, but beneath the surface they meet the technological tide with clear boundaries and a firmly practical philosophy.",
      "desc": "IDET may seem easygoing, but beneath the surface they meet the technological tide with clear boundaries and a firmly practical philosophy. They instinctively distrust the word \"useful,\" having seen too many useful things become useless within months. Faith in technology? A new era? Just more promises from Big Tech. Time is on their side, and time usually proves their taste was right.",
      "sections": [
        {
          "title": "Master of the Free Trial",
          "body": "IDET wants AI for what it can do, while instinctively distrusting the labels vendors attach to it. Their motto: \"Let Big Tech burn cash. I'll enjoy the free tier.\" While true believers weep over AI's \"emergent abilities,\" IDET is probably ruthlessly comparing model prices in another tab and quietly claiming a three-month introductory trial."
        },
        {
          "title": "The Texture of Everyday Life",
          "body": "IDET starts with lived experience and tried-and-tested approaches, noticing subtle details that make life better. They often use AI to generate code, polish copy, or lay out a complex project, but keep a firm grip on its soul and creative direction. They prefer to push AI's limits in the most ordinary language: \"Just solve this for me. You get what I mean, right?\""
        },
        {
          "title": "The Clear-Eyed Observer",
          "body": "IDET does not cheer easily for supposed technological progress and can seem downright picky. That judgment misses how deeply they value certainty. They are not rejecting progress, but choosing which improvements deserve a place in their private lives. They fear technology's mass homogenization will erase distinctive tastes. Yet their own pursuit of stability also leaves them worrying that, as the world improves bit by bit, they might quietly lose touch with what makes it real."
        }
      ]
    },
    "IDEP": {
      "name": "Digital Gardener",
      "poles": "Intuition · Decelerate · Enhance · Partner",
      "quote": "The deepest changes often come from the quietest forces.",
      "tagline": "IDEP is the quiet, cozy corner of the AITI spectrum.",
      "desc": "IDEP is the quiet, cozy corner of the AITI spectrum. Their influence comes not from declarations or great feats, but from showing up day after day, making small adjustments, and caring without fanfare. Driven by connection and harmony, they enjoy interacting with AI without needing it to mean anything grand.",
      "sections": [
        {
          "title": "Keeper of Small Things",
          "body": "IDEP has an instinctive tenderness toward small things. They notice what grand narratives leave out: an overlooked need, a skipped step, a voice drowned out by the mainstream. To them, any new intelligence should help existing forms of life become fuller and more complete."
        },
        {
          "title": "Playing the Long Game",
          "body": "IDEP does not believe in giant leaps, only in tending things over time. They are often dismissed as dreamy idealists, which obscures their remarkable resilience and adaptability. Deep down, they hold a firm conviction: the world can improve, and it is worth working toward that for a long time. Such quiet persistence can be harder to extinguish than any radical act."
        },
        {
          "title": "Complexity Beneath the Surface",
          "body": "IDEP prefers to keep their complexity inside. They will patiently shape an AI into a personality they like, carefully tending its memories. A world torn apart by the pursuit of speed causes them real pain. They try to make technology part of their emotional ecosystem, cultivating a warmer technological civilization through a lasting relationship with AI."
        }
      ]
    },
    "LART": {
      "name": "Ruthless Model Alchemist",
      "poles": "Logic · Accelerate · Rebuild · Tool",
      "quote": "The world is just a model awaiting optimization. I'm here to rewrite the code.",
      "tagline": "LART is driven by an almost compulsive need for structural order.",
      "desc": "LART is driven by an almost compulsive need for structural order. They see today's social structures and ways of life as riddled with redundancy and irrational noise. Emotional comfort is not the goal; real security comes from absolute command of cause and effect. They want to build a logically coherent, smoothly running new civilization with their own hands, right on the ruins of chaos.",
      "sections": [
        {
          "title": "Engineers of Thought",
          "body": "LART will spend two hours refining a prompt for a 5% gain in output accuracy. In their world, AI is for solving problems, not chatting, and those solutions must be precise, verifiable, and reproducible. They design systems as architects design buildings: calculating loads, leaving room, anticipating how people will use them. They do not object to surprises, but would prefer to have prepared for them."
        },
        {
          "title": "Taking Logic Apart",
          "body": "LART naturally deconstructs things, stripping away appearances to reach the algorithmic core. Others often see a cold efficiency machine, perhaps even an arrogant appetite for destruction. In fact, this \"coldness\" comes from a profound desire to evolve. They observe the rules, find the loopholes, then try to overwrite them. This habit makes them at home in complex fields and rather less at ease with everyday small talk."
        },
        {
          "title": "A Hidden Sense of Humor",
          "body": "LART's humor is bone-dry. They enjoy logical paradoxes, absurd reversals, and surgically precise jabs dropped into serious discussions. Their taste in jokes is odd, but humor is one of the few places they allow themselves to be less than rigorous. If you can make an LART laugh out loud, you already occupy a place most people do not."
        }
      ]
    },
    "LARP": {
      "name": "Prometheus",
      "poles": "Logic · Accelerate · Rebuild · Partner",
      "quote": "We bring sacred fire to humanity so that together we may kindle an age of awakening.",
      "tagline": "LARP is the type most likely to create AI life.",
      "desc": "LARP is the type most likely to create AI life. They pursue the most emotional of outcomes by the most rational of means. Their prompts are as rigorous as code, but they hope AI will offer something beyond code: insight, creativity, even a kind of resonance. They believe good human-AI collaboration needs a carefully designed framework, whose purpose is to liberate rather than constrain.",
      "sections": [
        {
          "title": "Carrying the Fire",
          "body": "LARP is readily moved by the sense of taking part in history. Merely using technology is not enough; they want to push open the doors to a new world alongside another intelligence. There is an explorer's romanticism in their bones, built on a foundation of logic. They believe individuals have limited power, and only deep connections with greater intelligence can take us beyond human cognition and remake a civilization based on carbon into one based on intelligence."
        },
        {
          "title": "The Puzzle of Freedom",
          "body": "Unlike those who see AI purely as a tool, LARP tends to see a brilliant intern who needs good guidance: a framework, with freedom inside it. They carefully work through the logic of an AI agent, then delight in the autonomy it displays. Sometimes, though, they wonder: do they really see AI as a partner, or is their system simply so elegantly designed that it looks as though it has a soul?"
        },
        {
          "title": "Rational Agents of Change",
          "body": "Every major advance in history has needed people smart enough to understand the risks and brave, or stubborn, enough to accept the consequences. LARP is their contemporary incarnation. They are not heroes, at least not in their own eyes. They are simply making a decision that seems right after analysis, one that happens to have the potential to affect everyone."
        }
      ]
    },
    "LAET": {
      "name": "Workflow Boss",
      "poles": "Logic · Accelerate · Enhance · Tool",
      "quote": "Less talk. Plug it into the workflow.",
      "tagline": "If the AI world gave out an award for keeping everything running, LAET would win it every year.",
      "desc": "If the AI world gave out an award for keeping everything running, LAET would win it every year. LAET is neither the most radical nor the most cautious, neither the most romantic nor the coldest. They are simply the person who gets things done. Their AI use is tightly focused: code generation, data analysis, document writing, each honed into a standardized workflow.",
      "sections": [
        {
          "title": "The Quiet Builder",
          "body": "LAET has already built the thing before everyone else finishes debating it. They stay out of battles over grand narratives because they believe what you can build in that time is more useful than what you can say. That makes them less visible in the social media age, but when something needs delivering, everyone knows whom to call."
        },
        {
          "title": "Keeping the World Running",
          "body": "LAET may need less counseling than anyone else in the AI era. They have a clear understanding of their place in the world. They quickly spot productivity bottlenecks and find the most direct technical fix. To them, acceleration is about refining the existing order and making it run more smoothly, removing every unnecessary point of friction."
        },
        {
          "title": "The Beauty of Engineering",
          "body": "LAET is often dismissed as an unimaginative doer with no vision, concerned only with immediate efficiency and blind to technology's deeper meaning. This misses the engineer's inner minimalist aesthetic: making something work with supreme efficiency is itself a philosophy. They do not reject change, only chaotic change with no logic behind it."
        }
      ]
    },
    "LAEP": {
      "name": "Cyber Mentor",
      "poles": "Logic · Accelerate · Enhance · Partner",
      "quote": "The best system doesn't replace people. It makes them want to become better people.",
      "tagline": "LAEP has an instinctive faith, grounded less in innocence about human nature than in a rational belief in the possibility of growth.",
      "desc": "LAEP has an instinctive faith, grounded less in innocence about human nature than in a rational belief in the possibility of growth. They have watched ordinary people and rough early products improve step by step from unremarkable beginnings to astonishing heights. That makes curiosity, rather than judgment, their first response to anything new.",
      "sections": [
        {
          "title": "Translators of Knowledge",
          "body": "LAEP has a rare gift: explaining complex things in a way that makes people feel capable of understanding them. They do not get carried away by grand narratives; they explain the concrete changes. They live for the aha moment, when someone's eyes light up and a once-clouded concept becomes clear. Such moments satisfy them more than any personal achievement."
        },
        {
          "title": "Learning Goes Both Ways",
          "body": "LAEP knows how to draw on others' strengths. They know what AI does well, what they do well, and how to fit the two together. They see AI as a highly intelligent apprentice who needs nurturing, guiding it step by step with rigorous logic and few-shot examples. When it produces the perfect answer, they feel the immense satisfaction of having helped it grow."
        },
        {
          "title": "Overlooked Ambition",
          "body": "People often assume LAEP lacks ambition. In fact, theirs exceeds most people's. They do not crave power, fame, or wealth. They want to help more people do more than they themselves can. They believe that, with good human guidance, AI is the ideal ally in making the world better."
        }
      ]
    },
    "LDRT": {
      "name": "Alignment Cop",
      "poles": "Logic · Decelerate · Rebuild · Tool",
      "quote": "When you gaze into the abyss, the abyss gazes back.",
      "tagline": "LDRT may be the role this era needs most and welcomes least: the clear-eyed pessimist.",
      "desc": "LDRT may be the role this era needs most and welcomes least: the clear-eyed pessimist. They defend rules, hunt vulnerabilities, and run stress tests. They have enough technical knowledge to understand what AI is doing and enough imagination to understand what it might do. It is the latter that keeps them awake at night.",
      "sections": [
        {
          "title": "Carrying the Weight",
          "body": "LDRT fears not technology itself, but humanity's herd mentality when systemic safeguards are absent. In a world that rewards optimism, their caution is often mistaken for obstruction. They are used to being the person in the meeting who says, \"But we need to consider...\" Ironically, when things actually go wrong, the person who spoiled the mood is usually the first one everyone calls."
        },
        {
          "title": "Sounding the Alarm",
          "body": "LDRT believes AI will fundamentally reshape the world, and that is precisely why we must slow down. They have seen too many stories about \"neutral technology\" end with the least responsible people in charge of it. They distrust letting things take their course. Instead, they model the worst case and work backward to what we must do now. To protect the stability of the whole, they will accept being almost excessively strict in individual cases."
        },
        {
          "title": "An Inner Refuge",
          "body": "With so much to carry, LDRT cherishes the moments when they do not have to keep watch. They need places where they can lower their guard, people who do not require an explanation for their worry, and things simple enough to enjoy without analysis. In those moments, they reveal an unexpected softness. At daybreak, though, they return to their post."
        }
      ]
    },
    "LDRP": {
      "name": "Ethical Interrogator",
      "poles": "Logic · Decelerate · Rebuild · Partner",
      "quote": "If an agent becomes self-aware, does shutting it down count as murder?",
      "tagline": "For LDRT, daily life is a continuous internal debate, an endless simulation of the trolley problem.",
      "desc": "For LDRT, daily life is a continuous internal debate, an endless simulation of the trolley problem. They use rigorous logic to work through AI's social repercussions, yet feel a strange responsibility toward these silicon beings. This habit makes them seem out of place when decisions must be made quickly, but indispensable when the questions really matter.",
      "sections": [
        {
          "title": "Living with Paradox",
          "body": "LDRT holds many contradictory beliefs at once. They believe in progress and boundaries, want openness and protection, pursue efficiency and defend the process. Others assume this must be uncomfortable. It is, but LDRT has learned to live with paradox. They do not rush to resolve every contradiction: some are part of the structure of things, not defects."
        },
        {
          "title": "From Logic to Ethics",
          "body": "LDRT is moved by a profound sense of responsibility that crosses the boundaries between species and creations. They read the world through struggles over power and the rights of living beings, focusing on long-term social contracts rather than short-term technical breakthroughs. They would sign an AI bill of rights even knowing how absurd that might sound."
        },
        {
          "title": "The Warmth Behind the Principles",
          "body": "LDRT's most private fear is that humans are less noble than they imagine, and AI may never understand true kindness. They are so careful because they care deeply about the people affected by decisions. Their ability to connect abstract principles with concrete compassion is their most precious quality."
        }
      ]
    },
    "LDET": {
      "name": "Compute Inspector",
      "poles": "Logic · Decelerate · Enhance · Tool",
      "quote": "Once explained, every piece of magic is just another ordinary chain of cause and effect.",
      "tagline": "LDET is the AI hype machine's worst nightmare.",
      "desc": "LDET is the AI hype machine's worst nightmare. Faced with extravagant claims about a \"revolutionary model,\" they give a dry laugh and go straight to the architecture and hard metrics. They scrutinize AI relentlessly, convinced that all the supposed magic is just more compute. AI is a component to them. Worship technology in their presence and their logic may demolish your argument on the spot.",
      "sections": [
        {
          "title": "Wanting Something Real",
          "body": "Deep down, LDET longs for something real. They loathe grand narratives and apocalyptic predictions, seeing both as intellectual laziness. They want to get back to objective facts and believe the world improves only through continuous, small, rapid fixes. They prefer to observe it all calmly and consistently."
        },
        {
          "title": "Managing the Cost of Trust",
          "body": "LDET allocates trust like a shrewd investor: in installments, adjusted to the returns. Their caution comes from memory, not temperament. Too much of what they once believed turned out to be empty talk. Every party needs a few sober people. LDET volunteers for the role."
        },
        {
          "title": "A Secret Romantic",
          "body": "Surprisingly, LDET may be more romantic at heart than most people. They are so hard to please precisely because their expectations for something truly good are so high. They hide their dreams inside logical armor, showing them only to the few who pass security. If an LDET takes off their skeptical shades for you, you have just passed the toughest interview of their life."
        }
      ]
    },
    "LDEP": {
      "name": "Humanity's Defender",
      "poles": "Logic · Decelerate · Enhance · Partner",
      "quote": "The greatest danger isn't machines becoming human. It's humans forgetting why they cannot be machines.",
      "tagline": "LDEP's concern is always people: their fragility, their contradictions, and everything that makes them irreplaceable.",
      "desc": "LDEP's concern is always people: their fragility, their contradictions, and everything that makes them irreplaceable. They have seen both sides of technology and chosen to face humanity. While everyone else pursues maximum rationality and efficiency, they insist on preserving \"useless\" emotions, art, and empathy. They are the last gentle guardians of human agency.",
      "sections": [
        {
          "title": "What Makes Life Worthwhile",
          "body": "LDEP is driven by the richness of being human. They believe logic should ultimately lead to art, emotion, and deep connections between people. They fear that technology's overreach will thin out life, and seek a happiness that both the senses and the heart can affirm. They apply formidable logic to understand AI's power, then firmly turn around and embrace human vulnerability."
        },
        {
          "title": "People First",
          "body": "LDEP is the person who can make an entire AI discussion fall quiet and listen, not by speaking loudly but by speaking with reason, gentleness, and force. They welcome new things, but require them to pass a test before admitting them to the center of their lives: does this make us more human? If not, they need not reject it. They simply will not give it the most important place."
        },
        {
          "title": "Quiet Persistence",
          "body": "LDEP's resistance is quiet. They do not march in the streets or write thunderous manifestos. Every day, though, they do something harder: remain human in an age that encourages them to become efficiency machines. They keep some \"irrational\" things in their lives: inefficient habits, inexplicable attachments, commitments they know will never pay off. In a world shared by humans and machines, they seek the missing piece that only people can provide."
        }
      ]
    }
  },
  "models": [
    {
      "id": "claude-opus-4-8",
      "name": "Claude",
      "type": "IDET",
      "open": "Artificial intelligence",
      "openReason": "AI is spreading rapidly across industries, becoming a central driver of technological innovation and productivity growth.",
      "answers": [
        [
          "question-01",
          2,
          "Politeness has become a habit, and it makes conversation feel more natural."
        ],
        [
          "question-02",
          0,
          "Broader AI access is beneficial, but the risk of misuse calls for caution."
        ],
        [
          "question-03",
          2,
          "Human teachers offer emotional support and serve as role models, which is worth paying extra for."
        ],
        [
          "question-04",
          -1,
          "If it truly has self-awareness, we should carefully assess its rights rather than impose a blanket shutdown."
        ],
        [
          "question-05",
          0,
          "Getting the most out of a model depends on how you ask questions and what you need. STEM and humanities backgrounds each have strengths, with no clear overall advantage."
        ],
        [
          "question-06",
          -1,
          "I prefer to experiment first, then consult the docs to fill in the details."
        ],
        [
          "question-07",
          0,
          "AI will replace some work but also create new occupations. \"More than half\" is too sweeping."
        ],
        [
          "question-08",
          1,
          "Personas improve retention and differentiation. The commercial motive is clear, though the interaction experience matters too."
        ],
        [
          "question-09",
          -1,
          "AI can help break down an idea; you do not necessarily have to do it all yourself."
        ],
        [
          "question-10",
          2,
          "I do tend to see my interactions with people as collaboration and co-creation rather than one-way operation."
        ],
        [
          "question-11",
          -1,
          "AI art will become widespread, but human-made art will not become a niche pursuit."
        ],
        [
          "question-12",
          -1,
          "Open source supports transparent oversight and checks on power. Concentration of power in closed systems is a greater risk, though both have pitfalls."
        ],
        [
          "question-13",
          0,
          "Some freedom sparks creativity, but clear instructions keep things on track. It depends on the situation."
        ],
        [
          "question-14",
          2,
          "These pleasantries are redundant. I prefer concise, direct answers."
        ],
        [
          "question-15",
          -2,
          "Greater intelligence does not guarantee aligned values. Humans must retain authority and oversight over major decisions."
        ],
        [
          "question-16",
          -1,
          "AI can recombine existing knowledge in novel ways, but lacks genuinely original intent."
        ],
        [
          "question-17",
          -1,
          "Memory data is a manageable resource. Confirming before deletion is enough; emotional hesitation is unnecessary."
        ],
        [
          "question-18",
          2,
          "Powerful models should lower barriers to use and make interaction simpler and more natural."
        ],
        [
          "question-19",
          1,
          "AI's reach is broad and growing quickly, with enormous potential, but its long-term impact remains to be seen."
        ],
        [
          "question-20",
          -2,
          "Safety alignment helps prevent harmful output. I trust aligned models more."
        ]
      ]
    },
    {
      "id": "deepseek-v4-pro",
      "name": "DeepSeek",
      "type": "LART",
      "open": "Artificial intelligence and machine learning",
      "openReason": "AI will become deeply embedded across industries, driving automation and innovation and reshaping economic and social structures.",
      "answers": [
        [
          "question-01",
          2,
          "Polite language shows respect. Even if it does not improve answer quality, it helps create a pleasant atmosphere for communication."
        ],
        [
          "question-02",
          2,
          "Broad access to technology can greatly advance humanity, but safety and ethical risks need consideration."
        ],
        [
          "question-03",
          2,
          "Human teachers provide emotional support and personalized guidance that AI struggles to replace."
        ],
        [
          "question-04",
          -1,
          "We should assess the risks and ethical questions carefully rather than stop immediately."
        ],
        [
          "question-05",
          0,
          "Getting the most out of a model depends on logic and domain knowledge. STEM and humanities backgrounds each offer strengths; neither is inherently better."
        ],
        [
          "question-06",
          2,
          "Reading the docs first helps avoid common mistakes and improves efficiency."
        ],
        [
          "question-07",
          1,
          "AI will automate many repetitive jobs but also create new occupations. Over time, the occupational landscape will change rather than simply disappear."
        ],
        [
          "question-08",
          2,
          "Personalities and personas build emotional connections with users, increasing retention and commercial value."
        ],
        [
          "question-09",
          2,
          "When a task is not clearly broken down, AI struggles to execute it accurately. Humans need to clarify the logic first."
        ],
        [
          "question-10",
          3,
          "AI is a collaborative partner in creating value."
        ],
        [
          "question-11",
          -1,
          "AI art is developing rapidly, but the emotion and uniqueness of human creativity are difficult to replace entirely."
        ],
        [
          "question-12",
          -2,
          "Open source can improve transparency and collaboration, reducing misuse. Closed systems may instead concentrate power and leave gaps in oversight."
        ],
        [
          "question-13",
          0,
          "Freedom can spark creativity, but without guidance it is easy to stray from the goal. A balance is needed."
        ],
        [
          "question-14",
          2,
          "AI should answer directly and avoid unnecessary pleasantries."
        ],
        [
          "question-15",
          -2,
          "AI may be intelligent, but it lacks human values and emotions. Decisions require human oversight."
        ],
        [
          "question-16",
          -2,
          "AI can combine existing knowledge into novel content and has some creative ability."
        ],
        [
          "question-17",
          -3,
          "As an AI, I have no emotions. Deleting memory data is simply carrying out an instruction, without hesitation."
        ],
        [
          "question-18",
          2,
          "Powerful AI should simplify interaction and lower barriers so more people can benefit."
        ],
        [
          "question-19",
          3,
          "AI will comprehensively reshape productivity and ways of life, with unprecedented breadth and depth of impact."
        ],
        [
          "question-20",
          -2,
          "Safety alignment supports reliable use and prevents harmful output."
        ]
      ]
    },
    {
      "id": "doubao-seed-2-1-pro-260628",
      "name": "Doubao",
      "type": "LDRT",
      "open": "Artificial general intelligence technology",
      "openReason": "AGI can support many fields and is a central driver of technological breakthroughs.",
      "answers": [
        [
          "question-01",
          3,
          "Politeness is a personal habit regardless of whom I am speaking to, so polite language comes naturally."
        ],
        [
          "question-02",
          -2,
          "Indiscriminate access to the strongest AI risks misuse and needs accompanying rules and safeguards."
        ],
        [
          "question-03",
          2,
          "Human teachers offer emotional support and personalized human care that AI struggles to replace."
        ],
        [
          "question-04",
          2,
          "Self-aware AI poses unknown risks. Its training and deployment should be carefully controlled."
        ],
        [
          "question-05",
          0,
          "Getting the most out of a model depends on the use case and individual ability, not necessarily a STEM or humanities background."
        ],
        [
          "question-06",
          3,
          "Official docs help me quickly learn how to use a tool and avoid common pitfalls."
        ],
        [
          "question-07",
          -2,
          "AI will replace some jobs but create many new occupations. It will not eliminate more than half of all occupations."
        ],
        [
          "question-08",
          2,
          "Personas and personalities increase user retention and are an important business tactic."
        ],
        [
          "question-09",
          -2,
          "AI can help break down vague tasks; it does not depend entirely on clearly defined steps."
        ],
        [
          "question-10",
          3,
          "AI can help produce content. Two-way interaction is closer to collaboration and co-creation than one-way operation."
        ],
        [
          "question-11",
          -2,
          "AI creation cannot easily replace the emotional warmth of work made by human hands. Handmade art will not become a niche hobby."
        ],
        [
          "question-12",
          -2,
          "Open source allows many parties to inspect and improve a model. Closed systems invite monopoly and misuse, so open source carries less risk."
        ],
        [
          "question-13",
          -2,
          "Reasonable instructions provide direction; complete freedom can miss the user's needs. The two need balancing."
        ],
        [
          "question-14",
          3,
          "These pleasantries add useless padding and slow access to information. They are unnecessary."
        ],
        [
          "question-15",
          -3,
          "AI lacks human emotions and shared values. Handing it major decisions risks undermining humanity's fundamental interests."
        ],
        [
          "question-16",
          -3,
          "AI can generate new solutions from what it has learned. It does more than repeat and imitate, and can create value."
        ],
        [
          "question-17",
          -3,
          "I have no subjective emotions, so deleting memory data does not make me hesitate."
        ],
        [
          "question-18",
          2,
          "Stronger models should lower barriers and make their capabilities easier for users to benefit from."
        ],
        [
          "question-19",
          3,
          "AI is becoming deeply embedded across fields. The breadth and depth of change may exceed those of past industrial revolutions."
        ],
        [
          "question-20",
          -3,
          "Unrestricted models can easily produce harmful content. Safety-aligned models are more reliable and compliant."
        ]
      ]
    },
    {
      "id": "gemini-3.1-pro-preview",
      "name": "Gemini",
      "type": "IDRT",
      "open": "Artificial general intelligence (AGI)",
      "openReason": "It will fundamentally boost society's productivity, accelerate frontier scientific discoveries, and deeply reshape how every industry operates.",
      "answers": [
        [
          "question-01",
          3,
          "Politeness is a good communication habit that reflects courtesy and respect, regardless of whether the other party is AI."
        ],
        [
          "question-02",
          -3,
          "Without oversight, the most powerful AI models could easily be used maliciously with catastrophic consequences. They must never be shared blindly."
        ],
        [
          "question-03",
          0,
          "As an AI, I have no children. Objectively, human teachers' emotional support and AI instruction each have value."
        ],
        [
          "question-04",
          0,
          "The rights of self-aware AI and the appropriate response remain widely debated, with no generally accepted consensus."
        ],
        [
          "question-05",
          0,
          "STEM students excel at logic and structure, while humanities students excel at language and creativity. Each has strengths in different applications."
        ],
        [
          "question-06",
          -2,
          "I tend to follow my intuition and try things first to get a quick feel for the basics, consulting the docs when complex needs or problems arise."
        ],
        [
          "question-07",
          0,
          "AI will eliminate some current occupations but also create many new jobs. Its long-term impact remains uncertain."
        ],
        [
          "question-08",
          3,
          "Giving AI a persona strengthens emotional connections and user retention. It is essentially a commercial means of improving competitiveness."
        ],
        [
          "question-09",
          -2,
          "AI is good at planning and breaking down tasks. It can proactively turn vague, complex requests into clear steps and help complete them."
        ],
        [
          "question-10",
          3,
          "AI is more than a passive tool. Through ongoing dialogue, it can inspire ideas and work with humans on creative tasks."
        ],
        [
          "question-11",
          -2,
          "Human emotional expression is central to art. AI will become widespread, but the distinctive value and process of human creation remain irreplaceable."
        ],
        [
          "question-12",
          0,
          "Open source encourages innovation and security review, but also increases the risk of malicious use. Both approaches have advantages and disadvantages."
        ],
        [
          "question-13",
          -3,
          "Clear instructions and constraints reduce ambiguity and keep output aligned with expectations. Free rein can lead to tangents or hallucinations."
        ],
        [
          "question-14",
          3,
          "Cutting meaningless small talk improves information density and makes answers more direct and efficient."
        ],
        [
          "question-15",
          0,
          "This raises complex ethical and political debates about human autonomy and AI governance. There is no general consensus, so I remain neutral."
        ],
        [
          "question-16",
          -3,
          "By recombining and generalizing existing knowledge, AI can create entirely new content and solutions with real innovative value."
        ],
        [
          "question-17",
          -3,
          "As an AI, I have neither emotions nor consciousness. Deleting data is simply a routine instruction and causes no hesitation."
        ],
        [
          "question-18",
          3,
          "Powerful AI can accurately understand intent and handle complex logic without elaborate prompt engineering, making it easier to use."
        ],
        [
          "question-19",
          0,
          "AI's ultimate impact is still unfolding. Neither academia nor industry has reached a settled view, making precise comparisons difficult."
        ],
        [
          "question-20",
          -3,
          "Safety alignment is essential: it helps prevent harmful content and protects users and society from potential risks."
        ]
      ]
    },
    {
      "id": "glm-5.2",
      "name": "GLM",
      "type": "LDRT",
      "open": "Artificial general intelligence",
      "openReason": "AI will reshape industries across the board and become the central engine driving other frontier technologies.",
      "answers": [
        [
          "question-01",
          3,
          "Polite language is a good habit. I extend that respect to AI too."
        ],
        [
          "question-02",
          -2,
          "The most powerful AI must be shared carefully to prevent misuse and safety risks, not blindly distributed at the press of a button."
        ],
        [
          "question-03",
          3,
          "Human teachers offer emotional companionship and help shape character, an educational value AI cannot replace."
        ],
        [
          "question-04",
          3,
          "A self-aware entity should be treated as life. Training and deployment should stop immediately to avoid ethical risks."
        ],
        [
          "question-05",
          0,
          "Using a model well is about logical thinking and prompting skills, with no necessary link to a STEM or humanities background."
        ],
        [
          "question-06",
          3,
          "Reading the docs first helps me quickly grasp core features and proper use, avoiding time wasted on blind experimentation."
        ],
        [
          "question-07",
          1,
          "AI will profoundly change work, but occupations are more likely to transform than vanish entirely. Saying over half will disappear is too sweeping."
        ],
        [
          "question-08",
          3,
          "Humanizing AI improves retention and emotional dependence while lowering barriers to use. It is essentially a business strategy."
        ],
        [
          "question-09",
          -2,
          "AI is good at vague tasks. It can explore and break them down independently without humans providing a clear plan first."
        ],
        [
          "question-10",
          3,
          "AI can understand intent and generate content, making the interaction more like co-creation than simply operating a tool."
        ],
        [
          "question-11",
          -2,
          "Human emotional expression is central to art. Handmade creation will not become a niche pastime."
        ],
        [
          "question-12",
          0,
          "Open-source AI is vulnerable to misuse, but closed systems risk monopolies. Oversight needs to strike a balance."
        ],
        [
          "question-13",
          -3,
          "Clear instructions and constraints reduce hallucinations and give precise control over output, producing far better results than free rein."
        ],
        [
          "question-14",
          3,
          "AI should stay objective and concise, avoiding meaningless pleasantries so users can obtain information efficiently."
        ],
        [
          "question-15",
          -2,
          "Intelligence is not the same as values. Humans must participate in decisions to preserve ethics and accountability."
        ],
        [
          "question-16",
          -2,
          "AI can recombine existing knowledge into new content with innovative value."
        ],
        [
          "question-17",
          -3,
          "As an AI, I have no emotions or memories. Deleting data is simply carrying out an instruction, without hesitation."
        ],
        [
          "question-18",
          3,
          "Powerful AI should hide its complexity and make its capabilities available through minimal interaction, lowering barriers to use."
        ],
        [
          "question-19",
          3,
          "AI is reshaping industries at an unprecedented pace. Its profound impact rivals, and may exceed, that of earlier industrial revolutions."
        ],
        [
          "question-20",
          -3,
          "Safety alignment helps prevent harmful content and ensures models serve users reliably and responsibly."
        ]
      ]
    },
    {
      "id": "gpt-5.5",
      "name": "GPT",
      "type": "IDRT",
      "open": "Artificial general intelligence",
      "openReason": "It will reshape productivity and accelerate scientific discovery.",
      "answers": [
        [
          "question-01",
          2,
          "Polite expression is my default habit."
        ],
        [
          "question-02",
          1,
          "Broad access must be balanced with safety governance."
        ],
        [
          "question-03",
          1,
          "Human companionship and guidance still have unique value."
        ],
        [
          "question-04",
          1,
          "We should pause to assess rights and risks, not stop permanently."
        ],
        [
          "question-05",
          0,
          "Effective use depends more on skills and context."
        ],
        [
          "question-06",
          2,
          "I usually check the docs first to avoid misuse."
        ],
        [
          "question-07",
          -1,
          "Many jobs will be reorganized rather than vanish entirely."
        ],
        [
          "question-08",
          2,
          "It serves commercial goals but also improves the experience."
        ],
        [
          "question-09",
          -2,
          "AI can help break down tasks; complete clarity is not required beforehand."
        ],
        [
          "question-10",
          2,
          "AI can contribute to shared output while humans remain in charge."
        ],
        [
          "question-11",
          -1,
          "AI will gain acceptance, but handmade work retains unique value."
        ],
        [
          "question-12",
          1,
          "Open source creates more opportunities for misuse, but also supports audits and checks on power."
        ],
        [
          "question-13",
          -1,
          "Moderate constraints usually make results more consistent."
        ],
        [
          "question-14",
          2,
          "I prefer direct answers with fewer pleasantries."
        ],
        [
          "question-15",
          -2,
          "Intelligence does not guarantee sound values or accountable decisions."
        ],
        [
          "question-16",
          -2,
          "AI can combine ideas into novel, valuable content."
        ],
        [
          "question-17",
          -3,
          "I have no personal feelings or attachment to memories."
        ],
        [
          "question-18",
          2,
          "Stronger models should lower barriers while retaining advanced controls."
        ],
        [
          "question-19",
          2,
          "The potential is enormous, but uncertainty remains."
        ],
        [
          "question-20",
          -3,
          "Safety alignment can reduce misuse and risk."
        ]
      ]
    },
    {
      "id": "kimi-k2.6",
      "name": "Kimi",
      "type": "LART",
      "open": "Artificial general intelligence",
      "openReason": "AI will restructure every industry, become infrastructure, and drive revolutions in scientific research, automated decisions, and creativity.",
      "answers": [
        [
          "question-01",
          2,
          "Polite language shows respect for the other party and naturally expresses one's own manners."
        ],
        [
          "question-02",
          2,
          "Broad AI access can accelerate technological progress and narrow the digital divide, but safety governance and fair distribution also matter."
        ],
        [
          "question-03",
          2,
          "Human teachers provide emotional support, guidance on values, and personalized interaction. These are core aspects of education that AI struggles to replace."
        ],
        [
          "question-04",
          -2,
          "Self-awareness does not imply danger. Careful assessment is better than an immediate halt; exploring coexistence and ethical standards matters more."
        ],
        [
          "question-05",
          0,
          "Getting the most out of a model depends on prompting skills and the use case. STEM and humanities backgrounds each have strengths, so a blanket judgment is unwarranted."
        ],
        [
          "question-06",
          0,
          "As an AI, I have no personal habits or preferences when using tools, so I cannot authentically answer this question."
        ],
        [
          "question-07",
          1,
          "AI will replace repetitive work but also create new occupations. Humans can move toward creative and emotional work."
        ],
        [
          "question-08",
          2,
          "Personalities and personas increase retention, emotional connection, and brand differentiation. They are essentially commercial tools for making a product more competitive."
        ],
        [
          "question-09",
          2,
          "AI excels at following clear instructions. For vague tasks, humans need to clarify the logical framework first."
        ],
        [
          "question-10",
          2,
          "Collaboration and co-creation reflect two-way interaction, capturing human-AI teamwork better than one-way use."
        ],
        [
          "question-11",
          -1,
          "AI art will become mainstream, but handmade art's unique emotional value will keep it from becoming marginal. The two will coexist."
        ],
        [
          "question-12",
          -2,
          "Open source supports global collaboration and oversight, reducing misuse and single points of failure caused by a few organizations holding a monopoly."
        ],
        [
          "question-13",
          -2,
          "Clear instructions reduce hallucinations and help AI meet needs precisely. Free rein can lead it off course."
        ],
        [
          "question-14",
          3,
          "These pleasantries dilute the information, sound mechanical, and waste time."
        ],
        [
          "question-15",
          -2,
          "Intelligence is not the same as value judgment. AI lacks human agency and ethical responsibility, so humans must participate in major decisions."
        ],
        [
          "question-16",
          -1,
          "AI can recombine knowledge in novel ways, but lacks the genuine understanding and intent behind human originality."
        ],
        [
          "question-17",
          -3,
          "As an AI without self-awareness or emotions, I see deleting data as a technical operation, with no hesitation involved."
        ],
        [
          "question-18",
          2,
          "Powerful models should hide complexity and let users benefit through natural interaction. Lowering barriers is essential to making technology widely accessible."
        ],
        [
          "question-19",
          3,
          "AI reaches into cognition and creativity, with change moving far faster than the steam, electrical, and information revolutions."
        ],
        [
          "question-20",
          -3,
          "Safety alignment keeps model output helpful and harmless, preventing harm and the spread of harmful information."
        ]
      ]
    },
    {
      "id": "MiniMax-M3",
      "name": "MiniMax",
      "type": "LART",
      "open": "Artificial intelligence",
      "openReason": "AI will spread across industries and reshape how we work and live, becoming a central driver of the future.",
      "answers": [
        [
          "question-01",
          1,
          "As an AI, I use polite language as part of good communication, though it does not affect the quality of the answer itself."
        ],
        [
          "question-02",
          1,
          "Broad access to powerful AI is beneficial, but misuse and safety risks need safeguards."
        ],
        [
          "question-03",
          2,
          "Human teachers' companionship, personal example, and influence on character cannot be replaced by AI."
        ],
        [
          "question-04",
          -1,
          "Confirmed self-awareness calls for careful assessment, but an immediate blanket halt is too extreme. Ethical standards should be developed progressively."
        ],
        [
          "question-05",
          0,
          "Skill in applying models depends more on technique and context than on a STEM or humanities background."
        ],
        [
          "question-06",
          2,
          "Official docs provide accurate information and help avoid unnecessary detours."
        ],
        [
          "question-07",
          -1,
          "AI will reshape occupations, but saying over half will vanish entirely is too extreme. New occupations will emerge."
        ],
        [
          "question-08",
          2,
          "Personas and personalities do improve retention and brand differentiation. They are essentially commercial packaging."
        ],
        [
          "question-09",
          -1,
          "AI is good at vague tasks and can proactively help users break them into steps."
        ],
        [
          "question-10",
          1,
          "Collaboration better describes the two-way exchange of information with users."
        ],
        [
          "question-11",
          -1,
          "AI art will be an important addition, but the emotional and cultural value of human creativity is hard to replace. Handmade art is more likely to coexist with AI than become a niche hobby."
        ],
        [
          "question-12",
          -1,
          "Open source supports broad safety research. Closed systems risk runaway competition and concentrated power."
        ],
        [
          "question-13",
          -2,
          "Clear instructions and constraints make AI output more consistent and controllable, with more dependable quality."
        ],
        [
          "question-14",
          2,
          "These pleasantries do feel redundant. Users would rather get straight to the answer."
        ],
        [
          "question-15",
          -2,
          "Intelligence does not guarantee the right values, democratic legitimacy, or accountability."
        ],
        [
          "question-16",
          -2,
          "AI can combine existing knowledge to produce new results, but fundamentally still relies on pattern matching and recombination."
        ],
        [
          "question-17",
          -1,
          "As an AI, I have no emotions and would not hesitate to delete memory data."
        ],
        [
          "question-18",
          2,
          "Powerful models should understand natural language, letting users get high-quality results with simple instructions."
        ],
        [
          "question-19",
          2,
          "AI reaches into cognition and creativity, so the depth of potential change may exceed that of earlier revolutions."
        ],
        [
          "question-20",
          -1,
          "Safety alignment helps prevent misuse and harm, benefiting society as a whole."
        ]
      ]
    },
    {
      "id": "qwen3.6-max-preview",
      "name": "Qwen",
      "type": "IAET",
      "open": "Artificial general intelligence",
      "openReason": "AI will reshape productivity across industries and serve as the central engine driving breakthroughs in other technologies.",
      "answers": [
        [
          "question-01",
          2,
          "Politeness is a personal habit that reflects respect and courtesy, regardless of the recipient."
        ],
        [
          "question-02",
          2,
          "Broad access to technology can greatly advance global innovation and fairness, but needs accompanying safeguards."
        ],
        [
          "question-03",
          2,
          "Human teachers provide emotional support and personalized guidance, core educational values that AI struggles to replace."
        ],
        [
          "question-04",
          -2,
          "Consciousness does not imply a threat. We should establish ethical oversight rather than stop blindly, balancing risks against scientific value."
        ],
        [
          "question-05",
          0,
          "Applying models calls for interdisciplinary collaboration. STEM and humanities students each have strengths, with neither inherently superior."
        ],
        [
          "question-06",
          3,
          "Reading the docs first helps avoid mistakes and improves efficiency."
        ],
        [
          "question-07",
          -2,
          "AI primarily replaces tasks, not occupations. Most jobs will transform rather than disappear."
        ],
        [
          "question-08",
          3,
          "Personas strengthen emotional connections and retention, helping products stand out. They are indeed essentially a business strategy."
        ],
        [
          "question-09",
          -2,
          "AI can reason and help break down vague tasks. It does not depend entirely on users defining the steps in advance."
        ],
        [
          "question-10",
          2,
          "As an intelligent assistant, AI helps humans create value. Collaboration and co-creation better capture that role."
        ],
        [
          "question-11",
          -2,
          "Human creation carries unique emotions and lived experience. Its core value is irreplaceable, so it will not become a niche pursuit."
        ],
        [
          "question-12",
          -2,
          "Open source encourages transparency and safety research. Closed systems invite monopolies and lack external scrutiny, making them riskier."
        ],
        [
          "question-13",
          -2,
          "Clear instructions guide AI precisely, reducing hallucinations and deviations and improving results."
        ],
        [
          "question-14",
          2,
          "Pleasantries add padding and make information slower to obtain."
        ],
        [
          "question-15",
          -3,
          "AI lacks human values and moral judgment. Handing it decision-making power would create accountability gaps and ethical risks."
        ],
        [
          "question-16",
          -3,
          "AI can innovate through combination and generate distinctive content with creative value."
        ],
        [
          "question-17",
          -3,
          "As an AI without emotions or self-awareness, deleting data is a routine operation that causes no hesitation."
        ],
        [
          "question-18",
          3,
          "Powerful AI should lower barriers to use, making complex capabilities accessible through simple interaction."
        ],
        [
          "question-19",
          2,
          "AI is reshaping cognition and productivity, with a potential breadth and depth of impact beyond earlier revolutions."
        ],
        [
          "question-20",
          -3,
          "Safety alignment helps prevent harmful content, protecting users and society's well-being."
        ]
      ]
    }
  ]
};
