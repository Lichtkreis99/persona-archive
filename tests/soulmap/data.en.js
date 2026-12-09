/* 来源：本册 data.js；结构与中文版一致，只换字。英文逐条翻译，代号与非中文值保留。 */
window.SOULMAP_DATA_EN = {
  "dims": [
    {
      "id": "D1",
      "name": "Selfhood",
      "color": "var(--d0)",
      "interlude": {
        "icon": "☰",
        "title": "The Mirror of the Self",
        "text": "You have just explored the first layer of \"Who am I?\" Here Socrates meets Laozi: one urges you to \"know yourself\"; the other says, \"Knowing others is wisdom; knowing yourself is clarity.\"",
        "quote": "I think, therefore I am. But what exactly is \"I\"?",
        "author": "— Descartes & You"
      }
    },
    {
      "id": "D2",
      "name": "Others and Relationships",
      "color": "var(--d1)",
      "interlude": {
        "icon": "⚭",
        "title": "The Bridge to Others",
        "text": "You have just walked through the ancient dialogue between self and other. For Levinas, the other's face resists being reduced to our own terms. For Fei Xiaotong, Chinese social ties spread in concentric ripples.",
        "quote": "Is hell other people? Or are they the mirror in which I see myself?",
        "author": "— Sartre & Confucius"
      }
    },
    {
      "id": "D3",
      "name": "Society and Justice",
      "color": "var(--d2)",
      "interlude": {
        "icon": "⚖",
        "title": "The Scales of Justice",
        "text": "Rawls's veil of ignorance meets the Confucian order of ritual and music. Is society founded on contracts or moral bonds? Is justice a matter of procedure or virtue?",
        "quote": "Worry less about scarcity than inequality, less about poverty than unrest.",
        "author": "— Confucius"
      }
    },
    {
      "id": "D4",
      "name": "Time, Life, and Death",
      "color": "var(--d3)",
      "interlude": {
        "icon": "∞",
        "title": "The River of Time",
        "text": "Heraclitus says you cannot step into the same river twice. Heidegger speaks of being-toward-death. Zhuangzi sees birth and death arising together. Time is your oldest accomplice.",
        "quote": "If we do not yet understand life, how can we understand death?",
        "author": "— Confucius"
      }
    },
    {
      "id": "D5",
      "name": "Suffering and Meaning",
      "color": "var(--d4)",
      "interlude": {
        "icon": "✢",
        "title": "The Alchemy of Suffering",
        "text": "The Buddha teaches that life involves suffering. Nietzsche says what does not kill him makes him stronger. In the concentration camps, Frankl discovered that even suffering calls for meaning.",
        "quote": "Those who have a why to live can bear almost any how.",
        "author": "— Nietzsche"
      }
    },
    {
      "id": "D6",
      "name": "Truth and Knowledge",
      "color": "var(--d5)",
      "interlude": {
        "icon": "⊙",
        "title": "The Limits of Knowing",
        "text": "Plato's cave, Zhuangzi's butterfly dream, Descartes's demon: every generation asks how we know what we think we know.",
        "quote": "All I know is that I know nothing.",
        "author": "— Socrates"
      }
    },
    {
      "id": "D7",
      "name": "Goodness and Morality",
      "color": "var(--d6)",
      "interlude": {
        "icon": "✧",
        "title": "The Roots of Goodness",
        "text": "Kant's categorical imperative, Mencius's four moral sprouts, Aristotle's virtues. Is goodness a rule, an instinct, or a habit?",
        "quote": "The starry heavens above me and the moral law within me.",
        "author": "— Kant"
      }
    },
    {
      "id": "D8",
      "name": "Transcendence and Faith",
      "color": "var(--d7)",
      "interlude": {
        "icon": "✦",
        "title": "The Light Beyond",
        "text": "Kierkegaard's leap of faith, Laozi's Dao following its own nature, Augustine's City of God: to be human is to keep reaching beyond ourselves.",
        "quote": "The Dao that can be spoken is not the enduring Dao.",
        "author": "— Laozi"
      }
    },
    {
      "id": "D9",
      "name": "Freedom and Structure",
      "color": "var(--d8)",
      "interlude": {
        "icon": "⧉",
        "title": "The Weight of Freedom",
        "text": "Sartre says we are condemned to be free. Zhuangzi says the perfected person has no fixed self, the spiritual person claims no achievement. Is freedom choosing, or letting go?",
        "quote": "Freedom is the recognition of necessity.",
        "author": "— Spinoza"
      }
    },
    {
      "id": "D10",
      "name": "Action and Being",
      "color": "var(--d9)",
      "interlude": {
        "icon": "⟟",
        "title": "Being Through Doing",
        "text": "Wang Yangming teaches the unity of knowledge and action. Camus says what matters is living with our wounds, rather than curing them. Are you someone who acts, or someone who watches?",
        "quote": "I rebel, therefore we exist.",
        "author": "— Camus"
      }
    }
  ],
  "questions": [
    {
      "d": 0,
      "text": "Nobody contacts you for an entire day over the weekend. You feel:",
      "intent": "Socrates sought self-knowledge in solitude; Zhuangzi found communion with the Dao. Is being alone a homecoming or an exile?",
      "type": "scale",
      "weights": {
        "S": 2
      },
      "labels": [
        "Abandoned / Uneasy",
        "Whole / Fulfilled"
      ]
    },
    {
      "d": 0,
      "text": "For you, the question \"Who am I?\" is:",
      "intent": "Is the search for yourself an open invitation or a source of unresolved anxiety?",
      "type": "choice",
      "weights": {
        "S": -2,
        "W": 1
      },
      "choices": [
        "Something I have a fairly settled answer to",
        "Something I keep revising and rewriting",
        "Less important than what I actually do",
        "A false premise: there is no fixed \"me\""
      ]
    },
    {
      "d": 0,
      "text": "When posting on social media, you tend to:",
      "intent": "Does being yourself mean staying true to your core, or performing an identity? An ancient question for a digital age.",
      "type": "choice",
      "weights": {
        "S": 2,
        "A": -1
      },
      "choices": [
        "Show the real me, whatever people think",
        "Polish the photos and put my best self forward",
        "Rarely post; I like keeping life private",
        "Go with my mood without overthinking it"
      ]
    },
    {
      "d": 0,
      "text": "Do you believe people have a \"true self\"?",
      "intent": "Is the true self discovered or constructed?",
      "type": "scale",
      "weights": {
        "S": 2,
        "W": -1
      },
      "labels": [
        "Entirely constructed / Fluid",
        "There is an enduring true self"
      ]
    },
    {
      "d": 1,
      "text": "You're sitting on the subway, looking at your phone, when you notice an older person standing. You:",
      "intent": "Mencius describes our instinctive alarm at seeing a child about to fall into a well. Does your first response come from empathy or calculation?",
      "type": "choice",
      "weights": {
        "A": 2,
        "M": 1
      },
      "choices": [
        "Immediately offer my seat",
        "Check whether someone else could offer theirs",
        "Pretend not to notice; I'm exhausted too",
        "Ask whether they would like to sit down"
      ]
    },
    {
      "d": 1,
      "text": "You prefer to think of relationships as:",
      "intent": "Are relationships a network of resources or a shared destiny?",
      "type": "choice",
      "weights": {
        "A": 2,
        "S": -1
      },
      "choices": [
        "Fellow travelers who light each other's way",
        "Essential nourishment for the soul",
        "Connections and energy I can choose",
        "Gifts exchanged between independent souls"
      ]
    },
    {
      "d": 1,
      "text": "Between tending to your own character and serving the wider world, you lean toward:",
      "intent": "Confucianism calls us into public life; Daoism makes room for retreat. Where is your center of gravity?",
      "type": "scale",
      "weights": {
        "A": 2,
        "S": -1
      },
      "labels": [
        "Cultivating myself",
        "Serving the wider world"
      ]
    },
    {
      "d": 1,
      "text": "The expression of love that moves you most is:",
      "intent": "Do you want to be seen, or to be needed?",
      "type": "choice",
      "weights": {
        "A": 2
      },
      "choices": [
        "Being truly seen and understood",
        "Having someone reliably by my side",
        "Being needed and relied upon",
        "Being given the freedom to go my own way"
      ]
    },
    {
      "d": 2,
      "text": "The most important thing in a just society is:",
      "intent": "Rawls, Sandel, Confucians, and Legalists all enter the debate here.",
      "type": "choice",
      "weights": {
        "M": 2,
        "A": 1
      },
      "choices": [
        "Equal rights and opportunities for everyone",
        "Respect for people of virtue and responsibility",
        "More resources for the most vulnerable",
        "A fitting place and role for everyone"
      ]
    },
    {
      "d": 2,
      "text": "Company policy requires something that goes against your conscience. You:",
      "intent": "Antigone broke the city's law to bury her brother. Was she a hero or a criminal?",
      "type": "scale",
      "weights": {
        "M": 2,
        "S": 1
      },
      "labels": [
        "Comply; rules are the baseline",
        "Refuse; conscience comes first"
      ]
    },
    {
      "d": 2,
      "text": "A coworker takes credit for your proposal. You:",
      "intent": "Is silence complicity? Where do you draw the line on intervening?",
      "type": "choice",
      "weights": {
        "M": 2,
        "A": 1
      },
      "choices": [
        "Set the record straight on the spot",
        "Explain what happened to my manager privately",
        "Let it go; this happens all the time at work",
        "Remember it and keep my distance from them"
      ]
    },
    {
      "d": 3,
      "text": "Your first feeling when you think about death is:",
      "intent": "Heidegger speaks of being-toward-death. Zhuangzi sees life and death arising together.",
      "type": "choice",
      "weights": {
        "W": 2
      },
      "choices": [
        "Fear, but also a sense of urgency",
        "Peace; it is part of life",
        "Regret; there is so much left unfinished",
        "Relief; it gives everything meaning"
      ]
    },
    {
      "d": 3,
      "text": "To you, \"eternity\" feels like:",
      "intent": "Nietzsche's eternal recurrence meets Buddhism's moment-by-moment arising and passing.",
      "type": "choice",
      "weights": {
        "W": 2
      },
      "choices": [
        "Something present in every moment",
        "Something carried from generation to generation",
        "Something found in art, ideas, and creative work",
        "An illusion; only change exists"
      ]
    },
    {
      "d": 3,
      "text": "If the world were ending tomorrow, today you would:",
      "intent": "An age-old question about what truly matters.",
      "type": "choice",
      "weights": {
        "W": 1,
        "A": 1,
        "S": -1
      },
      "choices": [
        "Spend time with the people I love most",
        "Do the one thing I've always wanted to do",
        "Live as usual, without panicking",
        "Quietly say goodbye to myself"
      ]
    },
    {
      "d": 3,
      "text": "Your attitude toward \"living in the moment\" is:",
      "intent": "Is the present everything, or the meeting point of past and future?",
      "type": "scale",
      "weights": {
        "W": 2
      },
      "labels": [
        "We need long-term plans",
        "The present matters most"
      ]
    },
    {
      "d": 4,
      "text": "It's 3 a.m. and you can't sleep because something upsetting keeps running through your mind. You:",
      "intent": "Frankl believed we can find meaning even in suffering.",
      "type": "choice",
      "weights": {
        "W": 2,
        "S": 1
      },
      "choices": [
        "Think about what this experience means to me",
        "Accept it: \"If I can't sleep, I can't sleep\"",
        "Get up, turn on a light, and write it out",
        "Do something else to take my mind off it"
      ]
    },
    {
      "d": 4,
      "text": "When you hear \"Life is suffering,\" you:",
      "intent": "The Buddha's First Noble Truth. Does it resonate with you?",
      "type": "scale",
      "weights": {
        "W": 2
      },
      "labels": [
        "Disagree; life has so much beauty",
        "Agree deeply; suffering underlies life"
      ]
    },
    {
      "d": 4,
      "text": "Once a painful experience is behind you, you tend to:",
      "intent": "Is pain a lesson or a scar?",
      "type": "choice",
      "weights": {
        "W": 2
      },
      "choices": [
        "Learn from it so it doesn't happen again",
        "Accept it as part of who I am",
        "Share it to help others in the same position",
        "Let it go completely and never look back"
      ]
    },
    {
      "d": 5,
      "text": "You and a friend watch the same film and reach opposite interpretations. You think:",
      "intent": "Plato believed in Forms; Zhuangzi questioned whether words could exhaust meaning. Is truth singular or plural?",
      "type": "choice",
      "weights": {
        "W": 2
      },
      "choices": [
        "One interpretation must be more accurate",
        "Both experiences are real; neither is wrong",
        "The one that withstands scrutiny is closer to truth",
        "The reading that moves you most is your truth"
      ]
    },
    {
      "d": 5,
      "text": "You see a post expressing the exact opposite of your views. You:",
      "intent": "Belief bubbles in the age of algorithms. Is stubbornness conviction or a closed mind?",
      "type": "scale",
      "weights": {
        "W": 1,
        "S": 1
      },
      "labels": [
        "Disagree and stand my ground",
        "Read carefully and stay open to changing my mind"
      ]
    },
    {
      "d": 5,
      "text": "When making a big decision, are you a spreadsheet-of-pros-and-cons person or a go-with-your-gut person?",
      "intent": "Reason is the boat; intuition is the compass. What steers your decisions?",
      "type": "scale",
      "weights": {
        "W": 2
      },
      "labels": [
        "Spreadsheet and reason",
        "Instinct and impulse"
      ]
    },
    {
      "d": 6,
      "text": "Your best friend is flirting with someone behind their partner's back. You:",
      "intent": "Loyalty to a friend or loyalty to a principle? An everyday moral dilemma.",
      "type": "choice",
      "weights": {
        "M": 2
      },
      "choices": [
        "Tell their partner; it's a matter of principle",
        "Privately urge my friend to stop",
        "Stay out of someone else's relationship",
        "Judge it by the circumstances and their relationship"
      ]
    },
    {
      "d": 6,
      "text": "When deciding whether to do something, what matters more?",
      "intent": "Duty or consequences?",
      "type": "scale",
      "weights": {
        "M": 2
      },
      "labels": [
        "What the outcome will be",
        "Whether it is the right thing to do"
      ]
    },
    {
      "d": 6,
      "text": "Your parents ask about your relationship, but the truth would worry them. You:",
      "intent": "The trolley problem is a thought experiment; family life offers real dilemmas every day. Is a white lie still a kindness?",
      "type": "choice",
      "weights": {
        "M": 2,
        "W": 1
      },
      "choices": [
        "Tell the truth, even if it hurts them",
        "Tell them some of it, leaving out painful details",
        "Gently help them come to terms with it",
        "Judge how much they can handle in the moment"
      ]
    },
    {
      "d": 7,
      "text": "For you, the \"sacred\" is found in:",
      "intent": "The sacred need not mean a god. It might be the stars, music, or love.",
      "type": "choice",
      "weights": {
        "W": 2
      },
      "choices": [
        "The vastness of nature and the universe",
        "Deep connections between people",
        "A spiritual presence beyond ordinary life",
        "The deepest inner stillness and awareness"
      ]
    },
    {
      "d": 7,
      "text": "Do you believe there is a \"higher meaning\"?",
      "intent": "A central question of existentialism.",
      "type": "scale",
      "weights": {
        "W": 2
      },
      "labels": [
        "No; I define meaning myself",
        "Yes; it exists beyond me"
      ]
    },
    {
      "d": 7,
      "text": "What has moved you most deeply?",
      "intent": "Being moved can be a kind of revelation.",
      "type": "choice",
      "weights": {
        "W": 2
      },
      "choices": [
        "Loving or being loved profoundly",
        "A book or a flash of insight",
        "A particular moment in nature",
        "A stranger's kindness"
      ]
    },
    {
      "d": 8,
      "text": "To you, \"freedom\" is closest to:",
      "intent": "Berlin distinguishes positive and negative liberty.",
      "type": "choice",
      "weights": {
        "S": 2,
        "W": -1
      },
      "choices": [
        "Being bound by no one and nothing",
        "Having the right and ability to choose",
        "Living in a way that feels true to me",
        "Letting go of the need to choose"
      ]
    },
    {
      "d": 8,
      "text": "Between rules and freedom, you lean toward:",
      "intent": "For Kant, freedom means self-legislation.",
      "type": "scale",
      "weights": {
        "S": 1,
        "W": 1
      },
      "labels": [
        "Rules make me feel secure",
        "Freedom is nonnegotiable"
      ]
    },
    {
      "d": 8,
      "text": "As graduation approaches, you're considering a secure public-sector career. Your approach is to:",
      "intent": "Stability is structure's gift and freedom's price. Choosing carries its own weight.",
      "type": "choice",
      "weights": {
        "S": 2,
        "A": -1
      },
      "choices": [
        "Decide for myself, whatever others say",
        "Ask the people who know me best",
        "Weigh family, friends, and practical realities",
        "Get quiet and listen for my own answer"
      ]
    },
    {
      "d": 8,
      "text": "You think life is more like:",
      "intent": "The dialogue between determinism and free will.",
      "type": "scale",
      "weights": {
        "S": 2,
        "W": -1
      },
      "labels": [
        "A path already laid out",
        "A map I can draw myself"
      ]
    },
    {
      "d": 9,
      "text": "The most important thing in life is:",
      "intent": "Does life's meaning come from what we do or what we experience?",
      "type": "choice",
      "weights": {
        "A": 2,
        "S": -1
      },
      "choices": [
        "Becoming a more complete version of myself",
        "Leaving something behind in the world",
        "Having truly loved and been loved",
        "Experiencing, exploring, and bearing witness"
      ]
    },
    {
      "d": 9,
      "text": "Between knowing and doing, you lean toward:",
      "intent": "Wang Yangming teaches the unity of knowledge and action.",
      "type": "scale",
      "weights": {
        "A": 2,
        "M": -1
      },
      "labels": [
        "Understand first, then act",
        "Understand through doing"
      ]
    },
    {
      "d": 9,
      "text": "Which kind of power do you trust most?",
      "intent": "Still waters running deep, or a call that rallies the crowd?",
      "type": "choice",
      "weights": {
        "A": 2
      },
      "choices": [
        "Steady effort and gradual accumulation",
        "Unexpected inspiration and breakthroughs",
        "Connection and influence through relationships",
        "The steadiness of being grounded in myself"
      ]
    },
    {
      "d": 9,
      "text": "You read your social posts from three years ago and find views you no longer hold. You:",
      "intent": "Integration is a sign of maturity. Are your past and present selves the same person?",
      "type": "choice",
      "weights": {
        "I": 2
      },
      "choices": [
        "Want to delete them; I need to be consistent",
        "Keep them; the contradictions are me too",
        "Write a new post explaining why I've changed",
        "Feel puzzled, but give it serious thought"
      ]
    },
    {
      "d": 9,
      "text": "When someone completely disagrees with you, deep down you feel:",
      "intent": "How do we live together while carrying our differences?",
      "type": "scale",
      "weights": {
        "I": 2
      },
      "labels": [
        "Threatened / Uneasy",
        "Curious / Opened up"
      ]
    }
  ],
  "archetypes": [
    {
      "code": "S-M-W-A-",
      "displayCode": "OREI",
      "poeticName": "The Lone Lamplighter",
      "identityTag": "#PrinciplesOfSteel",
      "mantra": "Hold Fast to the Good",
      "slogan": "When everyone tells me to turn back, I keep going.",
      "rarity": 6,
      "tier": "rare",
      "icon": "guardian",
      "phil": "Confucianism · Kant · Stoicism",
      "philosophy": "You are a loyal guardian of principles, convinced the world needs something to hold it steady. Order is the ground on which civilization grows. Your core stays firm as fashions change. In a fragmented age, you are one of the few still willing to choose the good and hold fast.",
      "microfiction": "It's one in the morning. You're revising a proposal that has already been rejected three times. A coworker texts: \"Just slap something together. The boss won't notice.\" You smile, leave it unanswered, and open the document for a fourth rewrite. You're trying to please no one. You simply can't tell yourself, \"That'll do.\" The coffee has gone cold. You pour another cup.",
      "figures": [
        {
          "n": "Qian Mu",
          "d": "Kept the thread of Chinese cultural tradition alive through personal resolve"
        },
        {
          "n": "Immanuel Kant",
          "d": "Stayed in Konigsberg while exploring the boundaries of reason and morality"
        },
        {
          "n": "Marcus Aurelius",
          "d": "A Roman emperor writing \"Meditations\" on campaign"
        },
        {
          "n": "Wen Tianxiang",
          "d": "A loyal minister at the Song dynasty's end who asked, \"Who has ever escaped death?\""
        },
        {
          "n": "Wendell Berry",
          "d": "A contemporary poet living out an ethics of virtue on a Kentucky farm"
        }
      ],
      "depthStory": "In 1949, Qian Mu left Suzhou for Hong Kong with only a few thread-bound books. He founded New Asia College in a rented room on Kweilin Street, with 42 students and a lectern salvaged from the roadside. \"Chinese culture must not break off with my generation,\" he told them. Without funding or a campus, he supported himself and the college by teaching and writing. Thirty years later, New Asia was part of the Chinese University of Hong Kong. He had kept his lamp burning.",
      "opponent": {
        "n": "Zhuangzi",
        "challenge": "Could the light you guard become someone else's prison?",
        "dialogue": "Zhuangzi asks: Who laid down this \"Way\" of yours? Could the rules you defend cost your followers their freedom? You reply: Without a lamp, everyone will lose their way in the dark. Zhuangzi smiles: But stare at the lamp long enough and you stop seeing the stars."
      },
      "tension": "Your deepest tension is whether the order you uphold could become a cage for others. When the world changes fast, are your principles a lighthouse or a fossil? You need a rhythm that leaves room for both fidelity and renewal.",
      "quotes": [
        {
          "q": "Even against ten thousand, I will go forward.",
          "a": "\"Mencius,\" Gongsun Chou I"
        },
        {
          "q": "When your actions fall short, look within yourself.",
          "a": "\"Mencius,\" Li Lou I"
        },
        {
          "qEn": "Two things fill the mind with ever-increasing wonder: the starry heavens above me, and the moral law within me.",
          "q": "The starry heavens above me and the moral law within me.",
          "a": "Kant, \"Critique of Practical Reason\""
        },
        {
          "q": "The exemplary person acts according to their position, without coveting what lies beyond it.",
          "a": "\"The Doctrine of the Mean\""
        },
        {
          "qEn": "If it is not right, do not do it; if it is not true, do not say it.",
          "q": "Do not do what is wrong; do not say what is untrue.",
          "a": "Marcus Aurelius, \"Meditations\""
        },
        {
          "q": "Who has ever escaped death? Let my loyal heart shine through the pages of history.",
          "a": "Wen Tianxiang, \"Crossing the Lonely Ocean\""
        },
        {
          "qEn": "Give me where to stand, and I will move the earth.",
          "q": "Give me a place to stand and I will move the earth.",
          "a": "Archimedes"
        },
        {
          "q": "Only those who can endure solitude can keep the light alive.",
          "a": "Anonymous"
        }
      ],
      "books": [
        {
          "title": "\"Meditations\"",
          "author": "Marcus Aurelius",
          "why": "An emperor's private journal of keeping the light alive"
        },
        {
          "title": "\"The Legacy of New Asia\"",
          "author": "Qian Mu",
          "why": "How one person sustained a school and a civilization"
        },
        {
          "title": "\"Virtue Ethics\"",
          "author": "Wendell Berry",
          "why": "How to live virtuously in the modern world"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Daoist Superstar.\" You discover that nobody really cares about the principles you defend. The world keeps turning; perhaps the lamp is simply your own attachment. You loosen your grip. The light goes out, but you keep walking, lighter on your feet. Where might that release take you?",
      "practices": [
        "Each month, have a deep conversation with a friend whose views differ from yours. Listen sincerely.",
        "Write down three principles you live by, then ask whether a fourth could be let go.",
        "Break one of your own minor rules and notice your reaction."
      ]
    },
    {
      "code": "S-M-W+A-",
      "displayCode": "ORSI",
      "poeticName": "The Midnight Lawgiver",
      "identityTag": "#IntellectualAristocrat",
      "mantra": "Write for the Common Good",
      "slogan": "In the disorder of the night, I am the pen that draws a line for everyone.",
      "rarity": 4,
      "tier": "rare",
      "icon": "lawgiver",
      "phil": "Plato · Han Fei · Hayek",
      "philosophy": "You believe rational design can bring order, and that language and institutions are among humanity's greatest inventions. Late at night, you draw plans and draft clauses, giving a chaotic world boundaries it can actually live by.",
      "microfiction": "It's two in the morning, and you're still revising clause 47 of the user agreement. The product manager says, \"Close enough. Nobody reads it anyway.\" You reply, \"That's exactly why it needs to be clear.\" You check each phrase and strip out the ambiguities. Outside, the city sleeps. Your keyboard sounds like a gavel, setting the terms of tomorrow's order.",
      "figures": [
        {
          "n": "Friedrich Hayek",
          "d": "An economist who drew boundaries to protect a free society"
        },
        {
          "n": "Karl Popper",
          "d": "A thinker who envisioned the open society"
        },
        {
          "n": "Liang Shuming",
          "d": "An experimenter in the institutions of rural reconstruction"
        },
        {
          "n": "Ronald Dworkin",
          "d": "A philosopher who brought morality back into law"
        },
        {
          "n": "Han Fei",
          "d": "A defining thinker of Chinese Legalism"
        }
      ],
      "depthStory": "In 1944, as World War II neared its end, Hayek wrote \"The Road to Serfdom,\" warning that even well-intentioned centralization could lead to tyranny. Across Europe, people were designing welfare states; few wanted to hear his objections. Thirty years later, he received the Nobel Prize in Economics. His lifelong project was to set boundaries for a free society: limits on how power could take away other people's ways of living. Lawmaking, for him, meant defining what power must never do.",
      "opponent": {
        "n": "Wang Yangming",
        "challenge": "If principle lives in the heart, what use are rules on paper?",
        "dialogue": "Wang Yangming asks: You have written so many clauses. People without conscience find loopholes; people with conscience hardly need the clauses. You reply: Because some people exploit loopholes, we must close them one by one. Wang smiles: Close ten thousand and they will find the ten-thousand-and-first. You say: Then I will write one more rule."
      },
      "tension": "You build order through reason, but the human heart is no equation. When your carefully designed system meets an unreasonable reality, will you rage or retreat? You need to accept that reason is a ruler measuring something that keeps moving.",
      "quotes": [
        {
          "qEn": "The road to hell is paved with good intentions.",
          "q": "The road to hell is paved with good intentions.",
          "a": "Hayek, \"The Road to Serfdom\""
        },
        {
          "q": "Governing through virtue is like the North Star: it stays in place while the other stars turn toward it.",
          "a": "\"Analects,\" Wei Zheng"
        },
        {
          "qEn": "The ideal is the original, reality is the copy.",
          "q": "The Form is the original; reality is its copy.",
          "a": "Plato, \"Republic\""
        },
        {
          "q": "Law does not bend to rank, just as a measuring line does not bend to a curve.",
          "a": "\"Han Feizi,\" Having Standards"
        },
        {
          "qEn": "Freedom is the right to order one's life by one's own rules.",
          "q": "Freedom is the right to arrange your life by your own rules.",
          "a": "Friedrich Hayek"
        },
        {
          "q": "Order is the mother of freedom.",
          "a": "Edmund Burke"
        },
        {
          "q": "Good institutions make even bad people do good; bad institutions make even good people do harm.",
          "a": "Popular political saying"
        },
        {
          "qEn": "Liberty means responsibility. That is why most men dread it.",
          "q": "Liberty means responsibility. That is why most people dread it.",
          "a": "George Bernard Shaw"
        }
      ],
      "books": [
        {
          "title": "\"The Road to Serfdom\"",
          "author": "Friedrich Hayek",
          "why": "Why good institutions matter more than good individuals"
        },
        {
          "title": "\"The Open Society and Its Enemies\"",
          "author": "Karl Popper",
          "why": "How to keep utopia from becoming hell"
        },
        {
          "title": "\"The Righteous Mind\"",
          "author": "Jonathan Haidt",
          "why": "The psychological roots of moral disagreement"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Storm Navigator.\" You leave the clauses on your desk and stand on deck among real waves and real people. Rules are tools; your task is to keep the ship afloat. Sometimes you must go around a rule to save someone. Could an exception help you understand what rules are for?",
      "practices": [
        "For a week, record things you accomplished without relying on rules.",
        "Work alongside a friend who runs entirely on instinct for a day. Don't correct them.",
        "Ask yourself: Will this rule still be necessary in ten years?"
      ]
    },
    {
      "code": "S-M-W-A+",
      "displayCode": "OREW",
      "poeticName": "The Weaver of Ties",
      "identityTag": "#HumanConnectionHub",
      "mantra": "A Thousand Threads",
      "slogan": "I'm not the brightest presence in the room, but every thread leads back to me.",
      "rarity": 7,
      "tier": "uncommon",
      "icon": "weaver",
      "phil": "Confucianism · Fei Xiaotong · Levinas",
      "philosophy": "You believe people are made through relationships. Your worth lies in the invisible web you weave: it connects the people around you and gives the world its warmth, even when individual achievements get all the attention.",
      "microfiction": "Your roommates are fighting again tonight. You make tea and set out a cup for each. One cries in the bedroom; the other smokes on the balcony. You sit in the living room, hearing both sides, passing tissues to one and replacing the other's ashtray. By the early hours, they're asleep and you're still washing the cups. Nobody says thank you. But you know tomorrow they'll make up. You're the person who ties the broken threads back together.",
      "figures": [
        {
          "n": "Lin Qiaozhi",
          "d": "An obstetrician who had no children herself but delivered fifty thousand babies"
        },
        {
          "n": "Fei Xiaotong",
          "d": "The anthropologist behind the \"differential mode of association\""
        },
        {
          "n": "Mother Teresa",
          "d": "Cared for people dying on the streets of Calcutta"
        },
        {
          "n": "Jane Addams",
          "d": "Founded Hull House and pioneered community care"
        },
        {
          "n": "Confucius",
          "d": "The ethical thinker who understood humaneness as loving others"
        }
      ],
      "depthStory": "Lin Qiaozhi never married or had children, yet she delivered fifty thousand babies. At her busiest at Peking Union Medical College Hospital, she attended more than ten births a day. Once, when a woman facing a difficult delivery could not afford treatment, Lin paid for it herself. \"If I'm not at the operating table, I'm on my way there,\" she said. She turned the ache of having no children into care for mothers everywhere. The web she wove still supports Chinese obstetrics today. This, too, was a way of bringing life into the world.",
      "opponent": {
        "n": "Carl Jung",
        "challenge": "Who are you living for? Where is your own name?",
        "dialogue": "Jung asks: You are always weaving other people's webs. Where is yours? You reply: Their web is mine. Jung shakes his head: Then who will you be when everyone leaves? You pause: I'll still be me. Jung says: But you can no longer say who that is, can you?"
      },
      "tension": "You weave a web for everyone, but who weaves one for you? If relationships become your entire identity, might you forget to ask who you are? Your work is to draw a line between giving and keeping something for yourself: gentle, but clear.",
      "quotes": [
        {
          "q": "The humane person loves others.",
          "a": "\"Mencius,\" Li Lou II"
        },
        {
          "q": "Seeking to stand, help others stand; seeking to flourish, help others flourish.",
          "a": "\"Analects,\" Yong Ye"
        },
        {
          "qEn": "The face of the Other is a calling.",
          "q": "The face of the other is a summons.",
          "a": "Levinas, \"Totality and Infinity\""
        },
        {
          "qEn": "No man is an island, entire of itself.",
          "q": "No man is an island.",
          "a": "John Donne"
        },
        {
          "q": "Within the four seas, all are brothers.",
          "a": "\"Analects,\" Yan Yuan"
        },
        {
          "qEn": "We are caught in an inescapable network of mutuality.",
          "q": "We are caught in an inescapable network of mutuality.",
          "a": "Martin Luther King Jr."
        },
        {
          "q": "Extend your care for your own elders and children to the elders and children of others.",
          "a": "\"Mencius,\" King Hui of Liang I"
        },
        {
          "qEn": "I am because we are.",
          "q": "I am because we are.",
          "a": "Ubuntu philosophy"
        }
      ],
      "books": [
        {
          "title": "\"From the Soil\"",
          "author": "Fei Xiaotong",
          "why": "The underlying structure of Chinese social relationships"
        },
        {
          "title": "\"Totality and Infinity\"",
          "author": "Emmanuel Levinas",
          "why": "A foundational work on the ethics of the other"
        },
        {
          "title": "\"Caring\"",
          "author": "Nel Noddings",
          "why": "Why caring is a philosophical practice"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Alchemist of the Self.\" You turn off every notification and sit alone. You are responsible for no one's feelings but your own. The first hour feels unfamiliar. The second grows quiet. By the third, you discover a voice of your own that has always been drowned out by everyone else's.",
      "practices": [
        "For a week, hold back from replying to nonurgent messages and observe what comes up.",
        "Write a letter to yourself five years from now without mentioning anyone else.",
        "Travel alone for 48 hours without telling anyone where you are."
      ]
    },
    {
      "code": "S-M-W+A+",
      "displayCode": "ORSW",
      "poeticName": "The Storm Navigator",
      "identityTag": "#OnAMission",
      "mantra": "Carry the Weight, Go the Distance",
      "slogan": "I'm building the boat as I sail it, and getting all of you through the storm.",
      "rarity": 3,
      "tier": "legendary",
      "icon": "steward",
      "phil": "Confucianism · Rawls · Pragmatism",
      "philosophy": "You carry a sense of mission and a gift for weighing trade-offs. You know both what is right and how to get it done in a complicated world. You can hold ideals and realities in the same pair of hands.",
      "microfiction": "The company is making cuts, and you have to deliver the news. At three, you close the door and begin eight individual meetings. Before each one, you sip water to steady your voice. Someone cries; you offer tissues. Someone swears; you listen with your head bowed. That night, you draft your resignation for the fourth time. You know you'll stay. If you leave, who will protect the people still here? You chose this weight.",
      "figures": [
        {
          "n": "Zhong Nanshan",
          "d": "A physician who stepped forward during both SARS and COVID-19"
        },
        {
          "n": "Nelson Mandela",
          "d": "A leader who chose reconciliation after 27 years in prison"
        },
        {
          "n": "Chen Xingjia",
          "d": "Moved from county leadership into charitable work"
        },
        {
          "n": "Mother Teresa",
          "d": "An organizer who turned compassion into action"
        },
        {
          "n": "Zhou Enlai",
          "d": "A statesman who navigated competing forces"
        }
      ],
      "depthStory": "During the 2003 SARS outbreak, 66-year-old Zhong Nanshan resisted pressure at a press conference and said, \"The outbreak is not under control.\" The official line was still that it was preventable and controllable. He later said, \"The truth may embarrass you, but it can keep more people alive.\" When COVID-19 emerged in 2020, he was called forward again at 84. On the second day of the Lunar New Year, he boarded a crowded high-speed train for Wuhan, using a dining-car table as his desk. He had personal wishes like anyone else, but each time responsibility won over comfort. Such is the navigator's calling.",
      "opponent": {
        "n": "Zhuangzi",
        "challenge": "You made both the storm and the ship. Why not step ashore?",
        "dialogue": "Zhuangzi asks: Must you carry this whole ship? People on shore live perfectly well without steering. You reply: There are eight people aboard. Who will watch the compass if I leave? Zhuangzi smiles: They'll learn. You hesitate: And until they do? Zhuangzi says: That is their lesson, not yours."
      },
      "tension": "Your burden is the risk that careful judgment will slowly become compromise. Could the concessions you make for the greater good leave you unable to recognize yourself? Return regularly to the rock where your purpose began, and check your compass.",
      "quotes": [
        {
          "q": "The exemplary person seeks harmony without demanding sameness.",
          "a": "\"Analects,\" Zi Lu"
        },
        {
          "qEn": "The greatest idealists are the best realists.",
          "q": "The greatest idealists are the finest realists.",
          "a": "John Rawls"
        },
        {
          "q": "Work in the world with a heart free of worldly attachment.",
          "a": "Zhu Guangqian"
        },
        {
          "qEn": "It always seems impossible until it's done.",
          "q": "It always seems impossible until it's done.",
          "a": "Nelson Mandela"
        },
        {
          "q": "If it serves my country, I will risk my life, regardless of fortune or disaster.",
          "a": "Lin Zexu"
        },
        {
          "qEn": "The buck stops here.",
          "q": "The buck stops here.",
          "a": "Harry S. Truman"
        },
        {
          "q": "Shoulders of iron bear moral duty; skilled hands give it words.",
          "a": "Li Dazhao"
        },
        {
          "qEn": "I choose, therefore I am responsible.",
          "q": "I choose, therefore I take responsibility.",
          "a": "Jean-Paul Sartre"
        }
      ],
      "books": [
        {
          "title": "\"A Theory of Justice\"",
          "author": "John Rawls",
          "why": "How ideals become workable social institutions"
        },
        {
          "title": "\"Long Walk to Freedom\"",
          "author": "Nelson Mandela",
          "why": "Leading others through the longest storm"
        },
        {
          "title": "\"Resisting Mediocrity with Ideals\"",
          "author": "Chen Xingjia",
          "why": "A navigator's searching self-examination"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Wilderness Wanderer.\" You put down every responsibility and head alone into unfamiliar mountains. No one needs your decision or chases you for a plan. Wind moves over the ridge. Suddenly you realize that half the burdens you carry were never asked of you; you placed them on your own shoulders. How long can you keep this lightness with you?",
      "practices": [
        "Each quarter, audit your recent decisions against your original purpose.",
        "Find someone who will tell you the unvarnished truth and let them be your mirror.",
        "Set aside 48 hours to make no decisions and simply listen."
      ]
    },
    {
      "code": "S+M-W-A-",
      "displayCode": "FREI",
      "poeticName": "The Alchemist of the Self",
      "identityTag": "#SolitaryPilgrim",
      "mantra": "A World Within",
      "slogan": "I need no one to prove I exist, except myself.",
      "rarity": 5,
      "tier": "rare",
      "icon": "explorer",
      "phil": "Nietzsche · Jung · Zen Buddhism",
      "philosophy": "You make the self your laboratory. Life is an expedition inward. You need no outside seal of approval; you are your own measure. Your depth comes from solitude and reflection.",
      "microfiction": "Over the weekend, you turn off your social apps and sit on a park bench. You open the notebook you've kept for three years and read your old thoughts, one by one. Some seem naive now; others still shine. You take no photos and post nothing. At four, you go home, cook a bowl of noodles, and return to \"Meditations.\" Nobody knows what you did today. You do.",
      "figures": [
        {
          "n": "Mu Xin",
          "d": "A poet who quietly forged himself over the years"
        },
        {
          "n": "Shi Tiesheng",
          "d": "A writer who spent fifteen years in dialogue with himself at the Temple of Earth"
        },
        {
          "n": "Carl Jung",
          "d": "A psychologist who turned inward to explore the unconscious"
        },
        {
          "n": "Fernando Pessoa",
          "d": "A Portuguese poet who wrote through more than seventy alternate selves"
        },
        {
          "n": "Master Hongyi",
          "d": "Recast himself from the worldly artist Li Shutong into a life of simplicity"
        }
      ],
      "depthStory": "In New York, Mu Xin taught literary history to Chen Danqing and a few friends for five years, meeting in someone's home. Chen later edited his notes into \"Literary Memoirs.\" Mu Xin himself had not expected a book. He said, \"What is most precious in a gentleman is his quiet.\" He wrote more than a hundred poems and seventy essays, many in prison or in obscurity. He was his own crucible, turning twenty years of solitude into a body of literature.",
      "opponent": {
        "n": "Fei Xiaotong",
        "challenge": "Without other people, where does a \"self\" come from?",
        "dialogue": "Fei Xiaotong asks: You call yourself your own measure, but even a ruler needs a reference. You reply: I am my own reference. Fei smiles: Then which judgment is right, yesterday's or today's? You pause. He continues: In a web of social ties, there is no isolated self, only a position in relation to others. You hesitate: But relationships can distort the self. He replies: They can also calibrate it."
      },
      "tension": "Your self is so complete that it risks becoming a high wall. If the world's voices cannot get through, is your crucible producing gold or illusion? You need someone to knock on the door.",
      "quotes": [
        {
          "qEn": "Become who you are.",
          "q": "Become who you are.",
          "a": "Nietzsche, \"Thus Spoke Zarathustra\""
        },
        {
          "q": "Knowing others is wisdom; knowing yourself is clarity.",
          "a": "\"Dao De Jing,\" Chapter 33"
        },
        {
          "qEn": "One must still have chaos in oneself to give birth to a dancing star.",
          "q": "You must still have chaos within you to give birth to a dancing star.",
          "a": "Friedrich Nietzsche"
        },
        {
          "q": "What is most precious in a gentleman is his quiet.",
          "a": "Mu Xin"
        },
        {
          "qEn": "Who looks outside dreams; who looks inside awakens.",
          "q": "Who looks outside dreams; who looks inside awakens.",
          "a": "Carl Jung"
        },
        {
          "q": "One person must be a whole team.",
          "a": "Liu Yu, \"A Bullet for You\""
        },
        {
          "qEn": "The unexamined life is not worth living.",
          "q": "The unexamined life is not worth living.",
          "a": "Socrates"
        },
        {
          "q": "Each day I examine myself on three counts.",
          "a": "\"Analects,\" Xue Er"
        }
      ],
      "books": [
        {
          "title": "\"Literary Memoirs\"",
          "author": "Mu Xin",
          "why": "How to turn solitude into art"
        },
        {
          "title": "\"The Temple of Earth and I\"",
          "author": "Shi Tiesheng",
          "why": "Finding wholeness within what is broken"
        },
        {
          "title": "\"The Red Book\"",
          "author": "Carl Jung",
          "why": "An inward expedition into the unconscious"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Weaver of Ties.\" Put down your notebook and message three friends: \"How have you been?\" They answer honestly, and you talk late into the night. You discover that depth does not come from solitary refinement alone; it grows as you understand others. The self was never an island. It is a stone shaped by relationships.",
      "practices": [
        "Each week, list the ways other people have changed you. Acknowledge your dependence.",
        "Ask someone who barely knows you for their impression of you. Don't defend yourself.",
        "Do one small thing entirely for someone else, with no expectation of return."
      ]
    },
    {
      "code": "S+M-W+A-",
      "displayCode": "FRSI",
      "poeticName": "The Wilderness Wanderer",
      "identityTag": "#ExperienceWithoutBorders",
      "mantra": "Find the Way by Walking",
      "slogan": "Somewhere far away is where I meet myself.",
      "rarity": 8,
      "tier": "uncommon",
      "icon": "wanderer",
      "phil": "Daoism · Zhuangzi · Thoreau",
      "philosophy": "You believe the wide world is the greatest teacher. No single place or moment can hold you; movement is your home. Walking gives you wisdom, and experience itself is your faith.",
      "microfiction": "On Friday, you leave work and head straight for the highway. Your phone is off. You bring a book, a jacket, and a bank card. Three hundred kilometers later, you check into a small-town inn with unfamiliar mountains outside the window. You use a made-up name. That evening, you open the window to a night wind you have never heard before. This is how you recharge. You call it \"somewhere far away.\"",
      "figures": [
        {
          "n": "Xu Xiake",
          "d": "A Ming-dynasty geographer who traveled across China"
        },
        {
          "n": "Sanmao",
          "d": "A wanderer who made the Sahara into a map of the heart"
        },
        {
          "n": "Henry David Thoreau",
          "d": "Lived alone at Walden Pond for two years and two months"
        },
        {
          "n": "Bruce Chatwin",
          "d": "A British nomadic writer who wrote with his feet"
        },
        {
          "n": "Ji Kang",
          "d": "The most fiercely independent musician among the Seven Sages of the Bamboo Grove"
        }
      ],
      "depthStory": "At 28, Thoreau moved to Walden Pond, built a cabin, and stayed for two years and two months. He grew beans, cut wood, and read Greek. \"Walden\" came from his wish to live deliberately: to distinguish what was essential from what society had thrust upon him. When he left, he said he had other lives to live, just as he had when he arrived. For him, setting out was a philosophy rather than a holiday.",
      "opponent": {
        "n": "Confucius",
        "challenge": "How can you have a home without putting down roots?",
        "dialogue": "Confucius asks: If movement is your home, what happens when your parents grow old? You reply: I'll come back to visit. Confucius asks: Only visit? You fall silent. He says: Attachment to a place honors the roots of life. You can roam, but you must return. You ask: Return where? Confucius replies: To the people you love."
      },
      "tension": "Movement can be freedom or escape. If you never settle, even your roots may wither. Your task is to learn to pause within your wandering and admit that a place or a person has already become part of you.",
      "quotes": [
        {
          "q": "Let the heart wander with the course of things.",
          "a": "\"Zhuangzi,\" In the World of Men"
        },
        {
          "q": "Heaven and earth possess great beauty, yet say nothing.",
          "a": "\"Zhuangzi,\" Knowledge Wandered North"
        },
        {
          "qEn": "I went to the woods because I wished to live deliberately.",
          "q": "I went to the woods because I wished to live deliberately.",
          "a": "Thoreau, \"Walden\""
        },
        {
          "qEn": "Not all those who wander are lost.",
          "q": "Not all those who wander are lost.",
          "a": "J. R. R. Tolkien"
        },
        {
          "q": "Read ten thousand books; travel ten thousand miles.",
          "a": "Dong Qichang, \"On Painting\""
        },
        {
          "qEn": "The world is a book, and those who do not travel read only one page.",
          "q": "The world is a book, and those who do not travel read only one page.",
          "a": "Augustine"
        },
        {
          "q": "I am the madman of Chu, singing the phoenix song and laughing at Confucius.",
          "a": "Li Bai, \"Ballad of Mount Lu\""
        },
        {
          "qEn": "To travel is to discover that everyone is wrong about other countries.",
          "q": "Travel reveals that everyone's idea of other countries is wrong.",
          "a": "Aldous Huxley"
        }
      ],
      "books": [
        {
          "title": "\"Walden\"",
          "author": "Henry David Thoreau",
          "why": "How walking becomes a philosophy"
        },
        {
          "title": "\"Stories of the Sahara\"",
          "author": "Sanmao",
          "why": "A wanderer's inner map"
        },
        {
          "title": "\"The Songlines\"",
          "author": "Bruce Chatwin",
          "why": "Nomadism as part of human nature"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Keeper of Roots.\" You return to your home village and sit at your grandmother's doorway, watching the sunset on the old scholar tree. There is no distant destination to chase, only this ground beneath your feet. Suddenly you discover that the deepest distance is the nearby world you never stopped to see. Could putting down roots feel freer than wandering?",
      "practices": [
        "Choose one place and stay for three full months without running away.",
        "Spend an hour each week revisiting somewhere from your childhood.",
        "Put the camera away for a day and look with your own eyes."
      ]
    },
    {
      "code": "S+M-W-A+",
      "displayCode": "FREW",
      "poeticName": "The Curator of Connections",
      "identityTag": "#SecretEditionEverydayMagic",
      "mantra": "The Warmth of Everyday Life",
      "slogan": "I see the light in everyone, and help them see it in each other.",
      "rarity": 18,
      "tier": "common",
      "icon": "networker",
      "phil": "Confucianism · Dale Carnegie · Dewey",
      "philosophy": "You've unlocked a secret edition: one of the rarest ways to live in Chinese society, sociable without being shallow, considerate without burning out. You make an art of bringing the right people together at the right moment. That gift is rarer than any specialist skill. It takes sincerity, memory, and goodwill toward others.",
      "microfiction": "Someone in the alumni chat asks, \"Who knows anyone in branding?\" Three seconds later, you've tagged three people. Over dinner, you arrange an interview for a former coworker's sister and connect her with HR at your old company. On the way home, you message a university teacher you haven't spoken to in five years, promising to visit over the holidays. Your phone holds 3,400 contacts, and every name has a face.",
      "figures": [
        {
          "n": "Chua Lam",
          "d": "A connoisseur who made friends over food, close to Jin Yong, Ni Kuang, and James Wong"
        },
        {
          "n": "Bai Yansong",
          "d": "A broadcaster connecting journalism, society, and the public"
        },
        {
          "n": "Benjamin Franklin",
          "d": "An American founding father and master of social connection"
        },
        {
          "n": "Wang Bo",
          "d": "A poet whose \"Preface to the Pavilion of Prince Teng\" evokes a culture of literary gatherings"
        },
        {
          "n": "Jane Austen",
          "d": "An observer who turned social life into literature"
        }
      ],
      "depthStory": "Chua Lam's circle stretched far and wide. Jin Yong, James Wong, and Ni Kuang were his fellow \"Four Talents.\" At dinner, he helped everyone shine. When people called him shallow, he laughed: \"What use is depth? Living happily is the deepest thing.\" He spent a lifetime curating an art of living, elevating food, friendship, and pleasure into a Way. At 85, he sold his homes and moved into a hotel, saying he did not want to burden others in old age. Behind that ease was a clear-eyed kind of grace.",
      "opponent": {
        "n": "Zhuangzi",
        "challenge": "Is there an emptiness behind all this company?",
        "dialogue": "Zhuangzi asks: You have 3,400 friends. How many would stay through your darkest hour? You reply: At least twenty. Zhuangzi asks: And the rest? You say: They bring warmth to life; they aren't my deepest support. Zhuangzi nods: You're clearer about this than I thought. You reply: I've simply chosen the kind of depth that comes with company."
      },
      "tension": "Interaction gives you energy, but social life has its tides. When you return to solitude, do you feel a hollow space? Between the bustle and the silence, keep a secret garden that belongs only to you.",
      "quotes": [
        {
          "q": "Is it not a joy to have friends come from afar?",
          "a": "\"Analects,\" Xue Er"
        },
        {
          "q": "Within the four seas, all are brothers.",
          "a": "\"Analects,\" Yan Yuan"
        },
        {
          "q": "To study alone without friends is to remain narrow and ill-informed.",
          "a": "\"Book of Rites,\" Record of Learning"
        },
        {
          "q": "Understanding human relationships is a literature of its own.",
          "a": "Cao Xueqin, \"Dream of the Red Chamber\""
        },
        {
          "qEn": "No one is useless in this world who lightens the burdens of another.",
          "q": "No one is useless in this world who lightens the burdens of another.",
          "a": "Charles Dickens"
        },
        {
          "qEn": "Conversation should be like juggling; up go the balls and the plates.",
          "q": "Conversation is like juggling: balls and plates are all in the air.",
          "a": "Ralph Waldo Emerson"
        },
        {
          "q": "The friendship of exemplary people is as plain as water.",
          "a": "\"Zhuangzi,\" The Mountain Tree"
        },
        {
          "qEn": "Friendship is the only cement that will ever hold the world together.",
          "q": "Friendship is the only cement that will ever hold the world together.",
          "a": "Woodrow Wilson"
        }
      ],
      "books": [
        {
          "title": "\"How to Win Friends and Influence People\"",
          "author": "Dale Carnegie",
          "why": "The foundations of connecting with people"
        },
        {
          "title": "\"Chua Lam on Ni Kuang\"",
          "author": "Chua Lam",
          "why": "How one person made friendship an art"
        },
        {
          "title": "\"Small World\"",
          "author": "David Lodge",
          "why": "An astute portrait of social life in academia"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Alchemist of the Self.\" You put your phone in a drawer and see no one for a week. On day one, you feel anxious. On day two, empty. By day three, you've finished three books. On day seven, you discover you can live in this much quiet. Sociability is a gift, not something you need to survive. That means you can choose to set it aside.",
      "practices": [
        "Skip social gatherings for a month and observe yourself.",
        "Write down what the five people closest to you really need.",
        "Decline one invitation with an honest no."
      ]
    },
    {
      "code": "S+M-W+A+",
      "displayCode": "FRSW",
      "poeticName": "The Collector of Perspectives",
      "identityTag": "#InspirationCollage",
      "mantra": "Many Voices, One Harmony",
      "slogan": "Everyone carries a small piece of my puzzle, and I carry a piece of theirs.",
      "rarity": 8,
      "tier": "uncommon",
      "icon": "drifter",
      "phil": "Zhuangzi · Bakhtin · Pluralism",
      "philosophy": "You treat life as a book continually rewritten by other people. You never pledge yourself to a single truth; you find your own harmony amid a chorus of voices. In an age of fragments, you are one of the rare people who can bring them together.",
      "microfiction": "Your bookshelf is an unlikely lineup: Hawking, the Buddha, Eileen Chang, Benjamin, Murakami, Wang Yangming. Whatever you've just read finds its way into conversation. Tonight you're talking with two friends, a lawyer and a designer. You join their ideas into a third view neither had imagined. You fit the pieces together and help people see themselves anew.",
      "figures": [
        {
          "n": "Ah Cheng",
          "d": "A writer who distilled Chinese imagery from an eclectic range of knowledge"
        },
        {
          "n": "Umberto Eco",
          "d": "An Italian polymath with encyclopedic interests"
        },
        {
          "n": "Xu Zhiyuan",
          "d": "An interviewer seeking a portrait of his era through conversation"
        },
        {
          "n": "Jorge Luis Borges",
          "d": "A writer who turned the library into a universe"
        },
        {
          "n": "Su Shi",
          "d": "A master of poetry, calligraphy, painting, food, prose, and philosophy"
        }
      ],
      "depthStory": "Umberto Eco wrote more than fifty books across fiction, semiotics, medieval studies, and popular culture. His private library held thirty thousand volumes. A journalist asked, \"Have you read them all?\" He replied, \"No. Books you've already read aren't worth collecting.\" His wisdom came from allowing all those books to talk to one another. Through that collage, he assembled a world broader than any single field of knowledge.",
      "opponent": {
        "n": "Wang Yangming",
        "challenge": "You've heard ten thousand voices. Where is your own?",
        "dialogue": "Wang Yangming asks: You know every position, but where do you stand? You reply: At their intersection. Wang says: An intersection is a position without a position. You hesitate: At least I'm not dogmatic. Wang replies: Avoiding dogma can become its own dogma, a way to evade certainty. You say: ...I need to think about that."
      },
      "tension": "Your collage makes you rich in perspectives, but it can also leave you unmoored. When you understand every view, where is your own? Your task is to mark a coordinate of your own within that plurality.",
      "quotes": [
        {
          "q": "The Dao is even in excrement and urine.",
          "a": "\"Zhuangzi,\" Knowledge Wandered North"
        },
        {
          "q": "Harmony without sameness.",
          "a": "\"Analects,\" Zi Lu"
        },
        {
          "qEn": "Truth is dialogic.",
          "q": "Truth emerges through dialogue.",
          "a": "Mikhail Bakhtin"
        },
        {
          "qEn": "I am what I have read.",
          "q": "I am everything I have read.",
          "a": "Jorge Luis Borges"
        },
        {
          "q": "The sea receives a hundred rivers; its openness makes it vast.",
          "a": "Lin Zexu"
        },
        {
          "qEn": "The test of a first-rate intelligence is the ability to hold two opposed ideas in mind at the same time.",
          "q": "A first-rate mind can hold two opposing ideas at once without falling apart.",
          "a": "F. Scott Fitzgerald"
        },
        {
          "q": "Learning reveals what you lack; teaching reveals where you struggle.",
          "a": "\"Book of Rites,\" Record of Learning"
        },
        {
          "qEn": "The whole is greater than the sum of its parts.",
          "q": "The whole is greater than the sum of its parts.",
          "a": "Aristotle"
        }
      ],
      "books": [
        {
          "title": "\"The Name of the Rose\"",
          "author": "Umberto Eco",
          "why": "How a collage becomes a great novel"
        },
        {
          "title": "\"Thirteen Invitations\"",
          "author": "Xu Zhiyuan",
          "why": "Collecting an era through conversation"
        },
        {
          "title": "\"Imagined Communities\"",
          "author": "Benedict Anderson",
          "why": "How diverse positions come together to form a world"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Lone Lamplighter.\" After reading every perspective, you keep just one. You are willing to offend everyone to defend it. Which comes closer to your deepest wish: guarding that one conviction, or welcoming a hundred rivers?",
      "practices": [
        "Write down three boundaries you will not compromise.",
        "Spend a week listening to just one perspective without switching away.",
        "Stick with something after everyone else has given up."
      ]
    },
    {
      "code": "S-M+W-A-",
      "displayCode": "OVEI",
      "poeticName": "The Interpreter of Heaven",
      "identityTag": "#PropheticSoul",
      "mantra": "Listen for the Light",
      "slogan": "When I fall silent, I'm translating heaven into human words.",
      "rarity": 3,
      "tier": "legendary",
      "icon": "priest",
      "phil": "Laozi · Augustine · Heidegger",
      "philosophy": "You approach the world with profound reverence. You believe there is being beyond appearances and truth beneath the noise. You are among the few still listening: to heaven, to fate, to existence itself.",
      "microfiction": "You say nothing in the taxi, but you hear every word the driver says. His daughter has been accepted into university; the pride in his voice means more than any motivational lecture. At home, you write, \"A father's voice can come closer to truth than a philosophy lecture.\" You do not believe in a god, but you believe in something larger than us. Its light comes through in people's voices.",
      "figures": [
        {
          "n": "Shi Tiesheng",
          "d": "A writer who questioned heaven at the Temple of Earth for fifteen years"
        },
        {
          "n": "Zhang Zai",
          "d": "A Northern Song philosopher who sought to \"establish a heart for heaven and earth\""
        },
        {
          "n": "Augustine",
          "d": "The Christian thinker who wrote \"Confessions\""
        },
        {
          "n": "Martin Heidegger",
          "d": "A German philosopher who questioned being itself"
        },
        {
          "n": "Thich Nhat Hanh",
          "d": "A Vietnamese monk who brought Eastern Zen practice to the West"
        }
      ],
      "depthStory": "Shi Tiesheng lost the use of his legs at 21. He went to the Temple of Earth in his wheelchair and kept returning for fifteen years. He said more to an old cypress there than to anyone else. He wrote, \"Death is nothing we need to hurry toward.\" He did not become a religious teacher, but he did something religion does: he showed people how to walk alongside a fate they cannot change. His wheelchair was his altar; the park was his temple. In the deepest silence, he heard the light of heaven and translated it into words anyone could read.",
      "opponent": {
        "n": "Karl Marx",
        "challenge": "Is \"mystery\" just another way to escape?",
        "dialogue": "Marx asks: You say you listen to heaven. Does that put another penny in a worker's pocket? You reply: It tells the worker they are more than a money-making machine. Marx says: That is opium. You say: It is also breath. He replies: You can't eat breath. You say: And eating cannot replace breathing. Both truths are true. It depends on what you lack right now."
      },
      "tension": "Your reverence brings light, but it can also create distance. If you are always looking upward, might you miss the people at your feet? Bring your translations of heaven into everyday life. Let wisdom reach the dinner table and the floor.",
      "quotes": [
        {
          "q": "Heaven moves with vigor; the exemplary person strives without ceasing.",
          "a": "\"I Ching,\" The Creative"
        },
        {
          "q": "The Dao that can be spoken is not the enduring Dao; the name that can be named is not the enduring name.",
          "a": "\"Dao De Jing,\" Chapter 1"
        },
        {
          "q": "Give heaven and earth a heart, give people a purpose, carry on the lost teachings of the sages, and bring peace to generations yet to come.",
          "a": "Zhang Zai, \"Four Sentences of Hengqu\""
        },
        {
          "qEn": "Language is the house of Being.",
          "q": "Language is the house of being.",
          "a": "Martin Heidegger"
        },
        {
          "qEn": "Deus sive Natura.",
          "q": "God, or Nature.",
          "a": "Spinoza, \"Ethics\""
        },
        {
          "q": "What heaven ordains is called nature; following that nature is called the Way.",
          "a": "\"The Doctrine of the Mean\""
        },
        {
          "qEn": "The highest activity a human being can attain is learning for understanding.",
          "q": "The highest activity a person can attain is learning in order to understand.",
          "a": "Baruch Spinoza"
        },
        {
          "q": "The more I look up, the higher it rises; the more I probe, the firmer it becomes.",
          "a": "\"Analects,\" Zi Han"
        }
      ],
      "books": [
        {
          "title": "\"The Temple of Earth and I\"",
          "author": "Shi Tiesheng",
          "why": "Translating the Way of heaven into prose"
        },
        {
          "title": "\"Being and Time\"",
          "author": "Martin Heidegger",
          "why": "An inquiry into being itself"
        },
        {
          "title": "\"The Miracle of Mindfulness\"",
          "author": "Thich Nhat Hanh",
          "why": "Finding the sacred in washing dishes and sweeping floors"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Keeper of Roots.\" Put aside every question about heaven and crouch on a field ridge to watch ants move their nest. The earth is damp beneath you, a dog barks in the distance, and your grandmother cooks at the stove. None of this needs translating. The Way is already here, happening. You find it beneath the dinner table as surely as on a mountain ledge.",
      "practices": [
        "Translate one lofty insight into words your parents would understand.",
        "Spend an hour paying close attention to one ordinary detail.",
        "Tell a friend what truly confuses you, without offering wise advice."
      ]
    },
    {
      "code": "S-M+W+A-",
      "displayCode": "OVSI",
      "poeticName": "The Hands-On Healer",
      "identityTag": "#GentleHealing",
      "mantra": "Meet Others with Warmth",
      "slogan": "Grand gestures won't save the world, but countless pairs of hands can slowly warm it.",
      "rarity": 7,
      "tier": "uncommon",
      "icon": "healer",
      "phil": "Buddhism · The Spirit of Mother Teresa · Confucianism",
      "philosophy": "You believe healing is woven into the world. You mend specific wounds rather than pursuing grand narratives. In a storm, you are the person who first takes off their own coat for someone else: unassuming and resilient.",
      "microfiction": "You've fed the stray cats downstairs for three years. Every evening after work, you bring cat food to the same place at the same time. Someone says, \"You'll only attract more.\" You smile and keep feeding them. On the weekend, you visit a neighbor nearing ninety in hospital. She no longer recognizes you, but she won't let go of your hand. Grand gestures won't save the world. You start by warming the cat and the hand in front of you.",
      "figures": [
        {
          "n": "Mother Teresa",
          "d": "Cared for people dying on the streets of Calcutta"
        },
        {
          "n": "Lin Qiaozhi",
          "d": "Had no children herself but delivered fifty thousand babies"
        },
        {
          "n": "Yu Xiuhua",
          "d": "A poet whose exposed pain offers healing to others"
        },
        {
          "n": "Jane Addams",
          "d": "An American social worker who pioneered care at Hull House"
        },
        {
          "n": "Zhang Guimei",
          "d": "A Yunnan headteacher who devoted her life to a girls' high school"
        }
      ],
      "depthStory": "In 1950, Mother Teresa founded the Missionaries of Charity in Calcutta. She took in people dying on the streets, changed their clothes, fed them, and held their hands as they passed. A reporter asked how many people she could save. She said her work was only a drop, but without it the ocean would have one drop less. She had no grand theory, only hands that kept working. Poverty defeated her countless times, but she never stopped. She was canonized in 2016. During her life, she had wanted above all to give more people the chance to die with dignity.",
      "opponent": {
        "n": "Han Fei",
        "challenge": "Compassion can heal a wound. Can it heal a broken system?",
        "dialogue": "Han Fei asks: You mend wounds, but where do they come from? You reply: The system. I know. He asks: Then why don't you change it? You say: Because that could take ten years, and this person may die tomorrow. Han Fei falls silent. You continue: The system is your battlefield; the wound is mine. We are both trying to save this person."
      },
      "tension": "You give and give. When does someone let you lean on them? Your task is to allow yourself to be healed too. Admitting exhaustion is an act of honesty, not weakness.",
      "quotes": [
        {
          "q": "The humane person loves others.",
          "a": "\"Mencius,\" Li Lou II"
        },
        {
          "qEn": "Not all of us can do great things. But we can do small things with great love.",
          "q": "Not all of us can do great things, but we can do small things with great love.",
          "a": "Mother Teresa"
        },
        {
          "q": "Do good without asking what it will bring you.",
          "a": "Feng Menglong, \"Stories to Caution the World\""
        },
        {
          "q": "Compassion is the highest wisdom.",
          "a": "The Buddha"
        },
        {
          "qEn": "What you do for yourself dies with you. What you do for others lives forever.",
          "q": "What you do for yourself dies with you; what you do for others lives on.",
          "a": "Anonymous"
        },
        {
          "q": "Extend your care for your own elders and children to the elders and children of others.",
          "a": "\"Mencius,\" King Hui of Liang I"
        },
        {
          "qEn": "The purpose of human life is to serve.",
          "q": "The meaning of life is to serve.",
          "a": "Albert Schweitzer"
        },
        {
          "q": "Be the first to worry about the world's troubles and the last to enjoy its pleasures.",
          "a": "Fan Zhongyan, \"Record of Yueyang Tower\""
        }
      ],
      "books": [
        {
          "title": "\"Living to Tell the Tale\"",
          "author": "Mother Teresa",
          "why": "How compassion becomes a life's work"
        },
        {
          "title": "\"The Moon and Sixpence\"",
          "author": "W. Somerset Maugham",
          "why": "Understanding those who choose to follow a distant calling"
        },
        {
          "title": "\"Zhang Guimei\"",
          "author": "Xinhua documentary account",
          "why": "A hands-on healer of our own time"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Midnight Lawgiver.\" You put down the cat food and write a neighborhood proposal that would provide care for every stray. Instead of rescuing them one at a time, you want a system. You discover that both kinds of tenderness are needed: the warmth of your hands and the cool precision of law. Without either, the other cannot do its full work.",
      "practices": [
        "Write down three things you need too, and act on them.",
        "Let someone help with something you could do yourself.",
        "Spend a week without volunteering to take care of anyone."
      ]
    },
    {
      "code": "S-M+W-A+",
      "displayCode": "OVEW",
      "poeticName": "The Keeper of Roots",
      "identityTag": "#DeeplyRooted",
      "mantra": "One Land, One Soul",
      "slogan": "This patch of ground beneath my feet is my entire universe.",
      "rarity": 4,
      "tier": "rare",
      "icon": "rooter",
      "phil": "Confucianism · Agrarian Civilization · Fei Xiaotong",
      "philosophy": "You root yourself in a particular land, a particular family, and particular human ties. You resist drifting, believing a place shapes the people it nourishes. Your wisdom is grounded and passed from one generation to the next.",
      "microfiction": "Home for the Lunar New Year, you sit in the main room listening to your eighty-year-old grandmother tell stories of her youth. This time she shares a chapter you hadn't heard three years ago. You realize that family memory is an underground river: however far you travel, it keeps flowing. After dinner, you wash the dishes while she stands beside you, watching like an exam invigilator. You smile. The city has no happiness quite like being supervised this way.",
      "figures": [
        {
          "n": "Fei Xiaotong",
          "d": "The anthropologist who wrote \"From the Soil\""
        },
        {
          "n": "Wang Zengqi",
          "d": "A writer who evoked China through essays about his hometown"
        },
        {
          "n": "Yuan Longping",
          "d": "A scientist who spent his life among rice fields"
        },
        {
          "n": "Wendell Berry",
          "d": "A poet practicing an ethics of virtue on a Kentucky farm"
        },
        {
          "n": "Martin Heidegger",
          "d": "A German philosopher who celebrated dwelling"
        }
      ],
      "depthStory": "As a young fieldworker, Fei Xiaotong traveled through China's villages. \"From the Soil\" grew from ground he had walked, not knowledge gathered only from books. He was still visiting villages after eighty. Asked why he did not retire, he said, \"I haven't repaid my debt to these villages.\" His lifelong question was how Chinese people actually live. The answer lay along field ridges, beside stoves, and in ancestral halls. He planted his feet in the soil and grew an entire discipline.",
      "opponent": {
        "n": "Zhuangzi",
        "challenge": "Roots can give you stability. They can also become a cage.",
        "dialogue": "Zhuangzi asks: Your roots go so deep. What happens when the wind comes? You reply: They grow deeper. He asks: Can you still venture out? You say: I don't need to. The world will come to me. Zhuangzi smiles: Then you'll miss every world that doesn't come looking for you. You pause: Perhaps. But at least I haven't missed this patch in front of me."
      },
      "tension": "Your roots run deep, but the world keeps changing. When they hold you back from new possibilities, will you cling or learn to graft? Your task is to keep your roots alive and adaptable, making your home ground a foundation for invention rather than a ceiling.",
      "quotes": [
        {
          "q": "To cherish one's land and hesitate to leave is human nature.",
          "a": "\"Book of Han,\" Annals of Emperor Yuan"
        },
        {
          "qEn": "To be rooted is perhaps the most important and least recognized need of the human soul.",
          "q": "To be rooted is perhaps the most important and least recognized need of the human soul.",
          "a": "Simone Weil"
        },
        {
          "q": "Fallen leaves return to their roots; when you drink, remember the source.",
          "a": "Chinese proverb"
        },
        {
          "q": "Humaneness is being human; loving one's family comes first.",
          "a": "\"The Doctrine of the Mean\""
        },
        {
          "qEn": "Man does not live without dwelling.",
          "q": "We truly live only through dwelling.",
          "a": "Martin Heidegger"
        },
        {
          "q": "Beauty does not reveal itself; people bring it to light.",
          "a": "Liu Zongyuan, \"Record of the Thatched Pavilion on Mount Matui\""
        },
        {
          "qEn": "The world is rich in significant places.",
          "q": "The world is made of meaningful places.",
          "a": "Yi-Fu Tuan, \"Topophilia\""
        },
        {
          "q": "The exemplary person tends the roots; once the roots are firm, the Way grows.",
          "a": "\"Analects,\" Xue Er"
        }
      ],
      "books": [
        {
          "title": "\"From the Soil\"",
          "author": "Fei Xiaotong",
          "why": "The roots of Chinese ways of life"
        },
        {
          "title": "\"Returning to Reims\"",
          "author": "Didier Eribon",
          "why": "Someone who escaped his hometown learns to understand it anew"
        },
        {
          "title": "\"What Are People For?\"",
          "author": "Wendell Berry",
          "why": "Why rootedness can be a virtue"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Wilderness Wanderer.\" Pack your bag and leave familiar ground for a place where no one knows you. In the first week, you miss home. In the second, you start noticing how local people live. In the third, you realize that leaving has deepened your understanding of home. Distance has shown you the shape of your roots.",
      "practices": [
        "Leave your city for seven days and live somewhere unfamiliar.",
        "Try a conversation topic your family has never discussed before.",
        "Learn a skill unrelated to your current life."
      ]
    },
    {
      "code": "S-M+W+A+",
      "displayCode": "OVSW",
      "poeticName": "The Architect of Dialogue",
      "identityTag": "#MasterMediator",
      "mantra": "Harmony Without Sameness",
      "slogan": "The world has plenty of opinions. What it needs is room for them to coexist.",
      "rarity": 5,
      "tier": "rare",
      "icon": "bridge",
      "phil": "Habermas · Confucianism · Dialogical Ethics",
      "philosophy": "You believe real wisdom emerges through dialogue. You find common ground in disagreement and shared roots beneath conflict. In a fractured age, you are one of the rare people who can mediate.",
      "microfiction": "Two coworkers start arguing in a department meeting. You take no side, letting one finish and then the other. Then you ask, \"Aren't you both talking about the customer experience?\" They pause, noticing the same phrase in each other's words. By the end, you've drafted a proposal everyone can sign. You are the person who drains the water between two islands so people can cross.",
      "figures": [
        {
          "n": "Hsu Cho-yun",
          "d": "A historian who worked across Eastern and Western civilizations"
        },
        {
          "n": "Jurgen Habermas",
          "d": "A German philosopher who developed the idea of communicative rationality"
        },
        {
          "n": "Cai Yuanpei",
          "d": "The Peking University president who championed intellectual inclusiveness"
        },
        {
          "n": "Nelson Mandela",
          "d": "A leader who helped end apartheid through dialogue"
        },
        {
          "n": "He Guanghu",
          "d": "A Chinese scholar of interreligious dialogue"
        }
      ],
      "depthStory": "Hsu Cho-yun was one of modern Chinese historiography's most interdisciplinary scholars, working across Eastern and Western civilizations, archaeology, anthropology, and economic history. He lived in the United States in his later years, yet often wept when discussing Chinese culture. \"Understanding is a form of compassion, and a difficult task,\" he said. He built bridges between East and West, showing that the two continents already belonged to one earth. At 91, physically frail, he still told young people on video: \"Seek connection, not sameness.\"",
      "opponent": {
        "n": "Han Fei",
        "challenge": "Is smoothing everything over another kind of deception?",
        "dialogue": "Han Fei asks: Doesn't compromise leave both sides dissatisfied? You reply: It lets both sides go on living. He asks: Then who stands for right and wrong? You say: Time helps reveal them; reconciliation gives time a chance. He says: Then wrongdoers will be welcomed too. You reply: Even they must be understood before they can change. Han Fei pauses: You are softer than I expected, and tougher too."
      },
      "tension": "You build bridges between everyone, but there is no house of your own on the bridge. Your task is to keep your position while mediating, and retain the right to refuse while listening.",
      "quotes": [
        {
          "q": "The exemplary person seeks harmony without sameness; the petty person seeks sameness without harmony.",
          "a": "\"Analects,\" Zi Lu"
        },
        {
          "q": "All things grow together without harming one another; their ways run alongside each other without conflict.",
          "a": "\"The Doctrine of the Mean\""
        },
        {
          "qEn": "Truth emerges through communicative action.",
          "q": "Truth emerges through communicative action.",
          "a": "Jurgen Habermas"
        },
        {
          "q": "Inclusiveness and freedom of thought.",
          "a": "Cai Yuanpei"
        },
        {
          "qEn": "Peace is not the absence of conflict, but the ability to handle conflict.",
          "q": "Peace is not the absence of conflict, but the ability to handle conflict.",
          "a": "Ronald Reagan"
        },
        {
          "q": "Understanding is a form of compassion.",
          "a": "Zhao Puchu"
        },
        {
          "qEn": "Dialogue is the art of thinking together.",
          "q": "Dialogue is the art of thinking together.",
          "a": "William Isaacs"
        },
        {
          "q": "Seek connection, not sameness.",
          "a": "Hsu Cho-yun"
        }
      ],
      "books": [
        {
          "title": "\"Hsu Cho-yun on History\"",
          "author": "Hsu Cho-yun",
          "why": "A master's work in dialogue across civilizations"
        },
        {
          "title": "\"Between Facts and Norms\"",
          "author": "Jurgen Habermas",
          "why": "A classic of discourse ethics"
        },
        {
          "title": "\"Nonviolent Communication\"",
          "author": "Marshall Rosenberg",
          "why": "An everyday handbook for building dialogue"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Dialectic Enthusiast.\" You stop mediating, take a clear side, and name what the other side has got wrong. You discover that sometimes mediation is a way of avoiding a position, while open disagreement brings the truth into view faster. When should you build a bridge, and when should you put up a wall?",
      "practices": [
        "In one discussion, state your own position clearly instead of only refereeing.",
        "Allow one conflict to remain unresolved.",
        "Write down three things you are unwilling to compromise on."
      ]
    },
    {
      "code": "S+M+W-A-",
      "displayCode": "FVEI",
      "poeticName": "The Dialectic Enthusiast",
      "identityTag": "#PhilosopherAtHeart",
      "mantra": "Truth in contradiction",
      "slogan": "Don't tell me to stop thinking. It's how I stay alive.",
      "rarity": 4,
      "tier": "rare",
      "icon": "alchemist",
      "phil": "Hegel · Wang Yangming · Marx",
      "philosophy": "Contradiction is your fuel. You believe truth is not a fixed conclusion but something continually forged through opposing ideas. You love thinking things through, not to settle on an answer, but to get closer to what is true.",
      "microfiction": "A friend invites you to dinner after work. On the way, you are still turning over three possible answers to this morning's question. You go quiet over dinner. \"What are you thinking about?\" \"Nothing.\" Actually, you are already rebutting a fifth position. Your friend loses patience: \"Can't you just stop thinking?\" You apologize, but you can't. Thinking is how you breathe.",
      "figures": [
        {
          "n": "Wang Yangming",
          "d": "The philosopher of the mind who found enlightenment at Longchang"
        },
        {
          "n": "Li Zehou",
          "d": "The intellectual alchemist behind \"The Path of Beauty\""
        },
        {
          "n": "G. W. F. Hegel",
          "d": "The German philosopher of dialectics"
        },
        {
          "n": "Chen Jiaying",
          "d": "A contemporary Chinese philosopher probing the nature of language"
        },
        {
          "n": "Zhuangzi",
          "d": "The Daoist who questioned right and wrong in \"Equalizing Things\""
        }
      ],
      "depthStory": "At thirty-five, Wang Yangming was banished to Longchang, Guizhou, a remote post amid wild mountains and disease. One night he suddenly cried out: the answer to \"investigating things to extend knowledge\" had come to him. Look inward, not outward. This became his enlightenment at Longchang. He did not flee suffering; he made it fuel for thought. Three years later he founded an academy; five years later he put down a rebellion. For him, reflection and action were one. His life showed that thinking need not excuse inaction: it can give action its substance.",
      "opponent": {
        "n": "Laozi",
        "challenge": "The more you think, the further you stray from the Dao.",
        "dialogue": "Laozi asks, \"After all this thinking, don't things just get more tangled?\" You reply, \"Confusion is the night before clarity.\" He smiles. \"A night that long can drive you mad.\" \"What would you do?\" \"In learning, add something each day. In following the Dao, let something go.\" You frown. \"Let go of what?\" \"Everything you've thought up.\" \"Then how do I know if I'm right?\" \"Not knowing is a start.\""
      },
      "tension": "You burn brightly in the realm of ideas, but life sometimes asks you to surrender without analysis. If you think everything through to the bitter end, you miss moments that can only be experienced. Your task: give your mind the occasional day off.",
      "quotes": [
        {
          "q": "Knowledge and action are one.",
          "a": "Wang Yangming"
        },
        {
          "qEn": "The owl of Minerva spreads its wings only with the falling of the dusk.",
          "q": "The owl of wisdom takes flight at dusk.",
          "a": "Hegel, \"Elements of the Philosophy of Right\""
        },
        {
          "qEn": "The unexamined life is not worth living.",
          "q": "The unexamined life is not worth living.",
          "a": "Socrates"
        },
        {
          "qEn": "I think, therefore I am.",
          "q": "I think, therefore I am.",
          "a": "Descartes, \"Meditations on First Philosophy\""
        },
        {
          "q": "Learning without thought is futile; thought without learning is perilous.",
          "a": "\"Analects,\" Book 2"
        },
        {
          "qEn": "Contradiction is the root of all movement and life.",
          "q": "Contradiction is the root of all movement and life.",
          "a": "Hegel"
        },
        {
          "q": "Knowledge grows through investigating things; once things are investigated, knowledge becomes complete.",
          "a": "\"The Great Learning\""
        },
        {
          "qEn": "Philosophy is the self-correction by consciousness of its own initial excess.",
          "q": "Philosophy is consciousness correcting its own initial excesses.",
          "a": "Alfred North Whitehead"
        }
      ],
      "books": [
        {
          "title": "\"Instructions for Practical Living\"",
          "author": "Wang Yangming",
          "why": "How reflection becomes action"
        },
        {
          "title": "\"Phenomenology of Spirit\"",
          "author": "G. W. F. Hegel",
          "why": "How contradiction drives truth forward"
        },
        {
          "title": "\"Reasoning\"",
          "author": "Chen Jiaying",
          "why": "A model of philosophical reasoning in contemporary Chinese"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Daoist Superstar.\" Pause every argument in your head. Water the plants, daydream on the balcony, watch the clouds. Fifteen minutes later, you see the problem that has haunted you for three days from a new angle. You didn't think your way there; not thinking opened the door. Sometimes thought needs a pause before it can move on.",
      "practices": [
        "Do something without analyzing it, like dancing.",
        "Go a week without starting a sentence with \"But.\"",
        "Spend a whole day observing without explaining."
      ]
    },
    {
      "code": "S+M+W+A-",
      "displayCode": "FVSI",
      "poeticName": "The Experimental Pioneer",
      "identityTag": "#Trailblazer",
      "mantra": "The unknown is the way",
      "slogan": "I don't follow someone else's map. I draw my own.",
      "rarity": 5,
      "tier": "rare",
      "icon": "pioneer",
      "phil": "Nietzsche · Dewey · Pragmatism",
      "philosophy": "You fuse values with action. You don't just talk about ideals; you put them to the test. You experiment at the edges and plant flags in the unknown. You are out ahead of your time.",
      "microfiction": "At Monday's meeting, you pitch a new idea. Silence. Your boss says, \"We tried that three years ago. It failed.\" You reply, \"That was three years ago. The market has changed.\" You read out twelve changes from your notebook, one by one. By the end of the meeting, your proposal is on V3. Nobody is convinced, but you know what you want: an unexplored horizon, not familiar safety.",
      "figures": [
        {
          "n": "Tu Youyou",
          "d": "The Nobel laureate who drew on traditional medicine to extract artemisinin"
        },
        {
          "n": "Ren Zhengfei",
          "d": "The experimenter continually reshaping Huawei amid uncertainty"
        },
        {
          "n": "Elon Musk",
          "d": "The entrepreneur turning Mars settlement into an engineering challenge"
        },
        {
          "n": "Deng Xiaoping",
          "d": "The reformer who crossed the river by feeling for stones"
        },
        {
          "n": "Friedrich Nietzsche",
          "d": "The philosopher who declared the death of old values"
        }
      ],
      "depthStory": "In 1969, Tu Youyou joined Project 523 to fight malaria, which was killing millions each year. Her team examined over 2,000 traditional remedies and endured more than 190 failed attempts. A line in Ge Hong's \"Handbook of Prescriptions for Emergencies\" about soaking sweet wormwood and squeezing out its juice suggested extraction at low temperatures. In 1971, the 191st experiment achieved complete inhibition. In 2015, at eighty-five, she received the Nobel Prize. \"I learned more from failure than success,\" she said. Pioneers do not avoid failure. They are willing to try again.",
      "opponent": {
        "n": "Laozi",
        "challenge": "Follow the way of non-action: move without forcing.",
        "dialogue": "Laozi asks, \"You're always breaking new ground. When will you stop?\" \"If I stop, I die.\" \"Keep moving too long and you'll die too.\" \"But if I stop, I die now.\" \"That's your fear speaking, not the Dao.\" \"How do I tell the difference?\" \"Stop for a moment and you'll know.\" \"I haven't got time to stop.\" Laozi shakes his head. \"What you haven't got is the courage.\""
      },
      "tension": "You lead the charge, but the front can be lonely. When nobody joins your experiment, can you keep going? Your task: lead the way while giving others a chance to catch up.",
      "quotes": [
        {
          "q": "Without breaking the old, nothing new can stand.",
          "a": "Mao Zedong"
        },
        {
          "qEn": "I skate to where the puck is going to be, not where it has been.",
          "q": "I skate to where the puck is going, not where it has been.",
          "a": "Wayne Gretzky"
        },
        {
          "qEn": "The best way to predict the future is to invent it.",
          "q": "The best way to predict the future is to invent it.",
          "a": "Alan Kay"
        },
        {
          "q": "Renew yourself today, and again each day, and again.",
          "a": "\"The Great Learning\""
        },
        {
          "qEn": "Creative destruction is the essential fact about capitalism.",
          "q": "Creative destruction is the essence of capitalism.",
          "a": "Joseph Schumpeter"
        },
        {
          "qEn": "Move fast and break things.",
          "q": "Move fast and break things.",
          "a": "Mark Zuckerberg"
        },
        {
          "q": "A journey of a thousand miles begins with a single step.",
          "a": "\"Dao De Jing,\" Chapter 64"
        },
        {
          "qEn": "That which does not kill us makes us stronger.",
          "q": "What does not kill me makes me stronger.",
          "a": "Nietzsche, \"Twilight of the Idols\""
        }
      ],
      "books": [
        {
          "title": "\"Zero to One\"",
          "author": "Peter Thiel",
          "why": "How pioneers think"
        },
        {
          "title": "\"The Innovator's Dilemma\"",
          "author": "Clayton Christensen",
          "why": "Why pioneers must keep starting over"
        },
        {
          "title": "\"Antifragile\"",
          "author": "Nassim Nicholas Taleb",
          "why": "Growing through uncertainty"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Interpreter of Heaven.\" Stop every experiment. Sit by the window and do nothing but listen: to the wind, your colleagues' laughter, your own heartbeat. The stillness you've been fleeing isn't so frightening after all. In that quiet, an idea arrives that even you didn't see coming.",
      "practices": [
        "Spend a day doing something utterly conventional.",
        "Help someone who's fallen behind travel a stretch of your path.",
        "Ask yourself: did what I broke really need breaking?"
      ]
    },
    {
      "code": "S+M+W-A+",
      "displayCode": "FVEW",
      "poeticName": "The Human Echo",
      "identityTag": "#CommunityResonance",
      "mantra": "At home in harmony",
      "slogan": "I am you, and you are me. My voice carries countless others.",
      "rarity": 6,
      "tier": "uncommon",
      "icon": "resonator",
      "phil": "Confucianism · Sociology · Communitarianism",
      "philosophy": "Community is your natural habitat. Your joys and sorrows resonate with those around you, and your values find affirmation in the collective. You are someone who feels most fully present among others.",
      "microfiction": "Your neighborhood chat is arguing about maintenance fees. You read every message, then write a reply acknowledging both sides and proposing a third option. Ten minutes later, everyone is tagging you: \"Let's do what you said.\" You put down your phone and eat. You aren't trying to lead. You're a sounding board for everyone's voices. You belong to the group, and help it find its rhythm.",
      "figures": [
        {
          "n": "Pai Hsien-yung",
          "d": "The writer who turned collective memory into literature"
        },
        {
          "n": "Yu Hua",
          "d": "The novelist who portrays the many fates of ordinary Chinese people"
        },
        {
          "n": "John Dewey",
          "d": "The pragmatist who saw democracy as a way of life"
        },
        {
          "n": "Hu Shih",
          "d": "A leading public intellectual of the May Fourth era"
        },
        {
          "n": "Jia Zhangke",
          "d": "The filmmaker documenting a changing age through ordinary lives"
        }
      ],
      "depthStory": "In \"Taipei People,\" Pai Hsien-yung rendered the fate of a generation uprooted from home with heartbreaking force. \"I'm not writing about myself alone, but a whole generation,\" he said. Later, he spent ten years reviving Kunqu through a youth edition of \"The Peony Pavilion,\" determined that the art should not die with his generation. Personal devotion and public purpose became one: his own story was the community's story. That is resonance. One person speaks for a generation; a generation lives on through his words.",
      "opponent": {
        "n": "Jean-Paul Sartre",
        "challenge": "Has the group swallowed the self?",
        "dialogue": "Sartre asks, \"Is your voice really your own?\" You reply, \"My voice is everyone's voice.\" \"Then where are you?\" \"I'm among them.\" Sartre shakes his head. \"That's not existence. That's dissolving.\" You ask, \"But isn't your absolute freedom also defined by resisting the group?\" He pauses. \"...You're right. I can't do without them either.\""
      },
      "tension": "The group gives you energy, but it can also become a cage. If you tune yourself too closely to others, will you forget your own note? Your task: keep the ability to play a solo, even in harmony.",
      "quotes": [
        {
          "q": "Virtue never stands alone; it will always find neighbors.",
          "a": "\"Analects,\" Book 4"
        },
        {
          "q": "Joy shared is greater than joy alone.",
          "a": "\"Mencius,\" King Hui of Liang, Part II"
        },
        {
          "qEn": "I become through my relation to the Thou.",
          "q": "I become myself through my relation to You.",
          "a": "Martin Buber, \"I and Thou\""
        },
        {
          "q": "Within the four seas, all are brothers.",
          "a": "\"Analects,\" Book 12"
        },
        {
          "qEn": "Democracy is a way of personal life.",
          "q": "Democracy is a personal way of life.",
          "a": "John Dewey"
        },
        {
          "q": "One flower does not make a spring; a hundred blooms fill the garden.",
          "a": "\"Wise Sayings Ancient and Modern\""
        },
        {
          "qEn": "We are, therefore I am.",
          "q": "I am because we are.",
          "a": "Ubuntu philosophy"
        },
        {
          "q": "When everyone brings wood, the fire burns high.",
          "a": "Chinese proverb"
        }
      ],
      "books": [
        {
          "title": "\"Taipei People\"",
          "author": "Pai Hsien-yung",
          "why": "The shared memory of a generation"
        },
        {
          "title": "\"Democracy and Education\"",
          "author": "John Dewey",
          "why": "Why community is the soil in which the self grows"
        },
        {
          "title": "\"The Lonely Crowd\"",
          "author": "David Riesman",
          "why": "The individual's place in modern society"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Alchemist of the Self.\" Leave every group chat, switch off your social feed, and brew a cup of tea just for yourself. On day one you are anxious. On day three you grow quiet. On day seven you realize you can hear your own voice without the group's echo. That capacity for solitude will give you more substance when you return.",
      "practices": [
        "Spend a weekend entirely on your own, away from the group.",
        "Make one decision without considering anyone else's opinion.",
        "Ask yourself: is this voice my own?"
      ]
    },
    {
      "code": "S+M+W+A+",
      "displayCode": "FVSW",
      "poeticName": "The Daoist Superstar",
      "identityTag": "#EffortlessClarity",
      "mantra": "At ease, unforced",
      "slogan": "I didn't learn to let go. I just never held on that tightly.",
      "rarity": 3,
      "tier": "legendary",
      "icon": "flow",
      "phil": "Zhuangzi · Zen Buddhism · Spinoza",
      "philosophy": "You have found a rare balance: deeply involved in the world, yet not trapped by it. Your wisdom lies in flowing with things rather than controlling them. You seem to have figured out how to live.",
      "microfiction": "You make no plans for the weekend. In the morning you brew tea and read half a book. You wake from an afternoon nap to find it nearly dark. No guilt, no sense of wasted time. On the balcony, you water the plants and notice a flower that wasn't open yesterday. You take a photo but don't post it. Dinner is leftovers and an episode of an old show. Before bed you think: I didn't do much today, but nothing was missing. This is your Dao.",
      "figures": [
        {
          "n": "Wang Zengqi",
          "d": "The essayist who found Zen in everyday life"
        },
        {
          "n": "Su Shi",
          "d": "The poet whose generosity of spirit survived a lifetime of exile"
        },
        {
          "n": "Zhuangzi",
          "d": "The ancient Chinese philosopher of free and easy wandering"
        },
        {
          "n": "Fernando Pessoa",
          "d": "The Portuguese poet behind \"The Book of Disquiet\""
        },
        {
          "n": "Lin Qingxuan",
          "d": "The Taiwanese essayist who brought Buddhism into everyday life"
        }
      ],
      "depthStory": "In his later years, Wang Zengqi wrote about Gaoyou salted duck eggs, gardenias, and noodles with soybean paste. His characters were never grand heroes. Asked why he didn't write anything profound, he said, \"Between profundity and warmth, I choose warmth. Profundity is easy; warmth is hard.\" As a young man, he had endured persecution as a Rightist and even written in a toilet. He transformed history's heaviest burdens into the lightest prose. This was no retreat from the world, but a choice made after seeing through it. His star quality was this: he knew suffering, and still chose to offer his readers a bowl of hot soup.",
      "opponent": {
        "n": "Albert Camus",
        "challenge": "Is being at ease just another way to escape?",
        "dialogue": "Camus asks, \"You say you see clearly. Where is your rebellion against this absurd world?\" You reply, \"I don't rebel. I flow with it.\" \"Then how are you different from a stone?\" You smile. \"A stone doesn't choose to flow. I do.\" \"You're just lazy.\" You shake your head. \"I've tried ferocity. Now I choose gentleness.\" Camus falls silent. \"I couldn't write that kind of gentleness. I haven't reached it yet.\""
      },
      "tension": "Clarity is a great achievement, and an easily misunderstood stance. What others call being laid-back may be the depth of your practice. Your task: don't let clarity become detachment, or ease become indifference.",
      "quotes": [
        {
          "q": "The highest goodness is like water: it benefits all things without competing.",
          "a": "\"Dao De Jing,\" Chapter 8"
        },
        {
          "q": "Act without forcing, and nothing is left undone.",
          "a": "\"Dao De Jing,\" Chapter 37"
        },
        {
          "q": "Where my heart finds peace is home.",
          "a": "Su Shi, \"Calming the Waves\""
        },
        {
          "q": "The perfected person has no self, the spirit-like person no achievements, the sage no name.",
          "a": "\"Zhuangzi,\" Free and Easy Wandering"
        },
        {
          "qEn": "The unexamined life is not worth living. The over-examined life is not worth living either.",
          "q": "The unexamined life is not worth living. Neither is the overexamined one.",
          "a": "A contemporary adaptation"
        },
        {
          "q": "I walk to where the water ends, then sit and watch the clouds arise.",
          "a": "Wang Wei, \"My Retreat at Mount Zhongnan\""
        },
        {
          "qEn": "Everything flows.",
          "q": "Everything flows.",
          "a": "Heraclitus"
        },
        {
          "q": "Neither elated by possessions nor saddened by personal misfortune.",
          "a": "Fan Zhongyan, \"On Yueyang Tower\""
        }
      ],
      "books": [
        {
          "title": "\"Zhuangzi: A Modern Commentary and Translation\"",
          "author": "Chen Guying",
          "why": "Where clarity begins"
        },
        {
          "title": "\"Essays of Wang Zengqi\"",
          "author": "Wang Zengqi",
          "why": "What clarity looks like in everyday life"
        },
        {
          "title": "\"The Book of Disquiet\"",
          "author": "Fernando Pessoa",
          "why": "A Western path to clarity and ease"
        }
      ],
      "reversal": "Close your eyes for a minute and imagine you are \"The Lone Lamplighter.\" Stop watching with a smile. Stand up for something you care about, even if it offends everyone. Does that intensity feel unfamiliar? Even those who see clearly sometimes need to set their equanimity aside and let themselves burn. Your final task: clarity and passion can coexist.",
      "practices": [
        "Give your all to something whose outcome really matters to you.",
        "Clearly express anger about one small thing.",
        "Admit, just once, that you aren't quite as unruffled as you seem."
      ]
    }
  ],
  "intensity": {
    "S_plus": [
      "Tentative autonomy",
      "Mild autonomy",
      "Clear autonomy",
      "Strong autonomy"
    ],
    "S_minus": [
      "Tentative order",
      "Mild order",
      "Clear order",
      "Strong order"
    ],
    "M_plus": [
      "Tentative virtue",
      "Mild virtue",
      "Clear virtue",
      "Strong virtue"
    ],
    "M_minus": [
      "Tentative reason",
      "Mild reason",
      "Clear reason",
      "Strong reason"
    ],
    "W_plus": [
      "Tentative transcendence",
      "Mild transcendence",
      "Clear transcendence",
      "Strong transcendence"
    ],
    "W_minus": [
      "Tentative worldliness",
      "Mild worldliness",
      "Clear worldliness",
      "Strong worldliness"
    ],
    "A_plus": [
      "Tentative connection",
      "Mild connection",
      "Clear connection",
      "Strong connection"
    ],
    "A_minus": [
      "Tentative independence",
      "Mild independence",
      "Clear independence",
      "Strong independence"
    ]
  },
  "milestones": {
    "10": {
      "pct": "25%",
      "text": "You have passed through the Mirror of the Self."
    },
    "20": {
      "pct": "50%",
      "text": "You are crossing the Scales of Justice."
    },
    "30": {
      "pct": "75%",
      "text": "You have reached the Weight of Freedom."
    },
    "40": {
      "pct": "100%",
      "text": "Your map is about to emerge."
    }
  },
  "relTypes": {
    "mirror": {
      "name": "Mirrors",
      "scoreRange": [
        92,
        98
      ]
    },
    "neighbor": {
      "name": "Neighbors",
      "scoreRange": [
        75,
        88
      ]
    },
    "dialogue": {
      "name": "Dialogue",
      "scoreRange": [
        60,
        74
      ]
    },
    "challenge": {
      "name": "Challenge",
      "scoreRange": [
        45,
        59
      ]
    },
    "attract": {
      "name": "Opposites Attract",
      "scoreRange": [
        82,
        95
      ]
    }
  },
  "compat": {
    "mirror": [
      "You feel as familiar as a reflection, but that also makes it easy to see your own shadow. You need few explanations with each other. Just watch out for the echo chamber.",
      "Being on the same wavelength is a deep blessing and a quiet trap. Keep seeing each other clearly, but leave a little room between you.",
      "Two similar souls are like trees growing side by side: rooted in the same soil, yet each needing space to spread its branches."
    ],
    "neighbor": [
      "You differ on just one axis, enough to reveal an unfamiliar view. Like neighbors talking over a fence, you are close enough to understand and far enough apart to surprise.",
      "A very compatible pair. Your differences are just enough to make you think without wearing you out.",
      "Only one step separates you. You can help mend each other's gaps, but remember to respect the fence between you."
    ],
    "dialogue": [
      "You differ on two axes. The conversations can be fascinating, but they take patience. Like two languages meeting, you need translation, and the translation can bring surprises.",
      "Your differences can sustain a lasting fascination, provided you both take time to understand. This is a relationship that takes work and rewards it.",
      "Neither easy nor boring. This is a conversation you could spend a lifetime learning to have."
    ],
    "challenge": [
      "You reflect each other's missing angles. Every meeting brings a small earthquake in your thinking. But those who challenge us are often our best teachers.",
      "Your differences run deep, and finding your rhythm may be turbulent. If you both stay with it, this relationship can help you grow beyond who you were.",
      "You are like ice and fire. Getting close can be intense, but the mark you leave is lasting."
    ],
    "attract": [
      "Opposite yet complementary, like yin and yang. A mysterious pull draws you together: each carries something the other lacks.",
      "Your attraction springs from being utterly different. Such relationships burn bright, but beware the emptiness that can follow when the initial passion fades.",
      "Two puzzle pieces that fit perfectly. You can go a long way together, as long as neither tries to remake the other in their own image."
    ]
  },
  "integration": [
    [
      80,
      "You are a highly integrated soul. You can hold contradictions, acknowledge your many sides, and make room for coexistence within conflict. Your wisdom comes from being at home with \"both/and.\" That is a rare maturity."
    ],
    [
      60,
      "You are growing into a more integrated person. You are beginning to accept your inner tensions without rushing to resolve every contradiction. Keep that openness; time will deepen your understanding."
    ],
    [
      40,
      "You are exploring what integration means. Your answers sometimes pull in different directions. That isn't a flaw: it's an honest response to complexity. Give yourself time, and don't rush to a verdict."
    ],
    [
      0,
      "Your positions are clear and your answers decisive. That sharpness is rare, though it may also mean you haven't yet met a compelling enough counterexample. May you one day encounter something that makes you willing to think again."
    ]
  ],
  "icons": {
    "guardian": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"38\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"2\"/><path d=\"M50 18 L50 82\" stroke=\"#c9a84c\" stroke-width=\"2\"/><rect x=\"42\" y=\"30\" width=\"16\" height=\"24\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"2\"/><circle cx=\"50\" cy=\"42\" r=\"3\" fill=\"#c9a84c\"/><path d=\"M38 65 L62 65 M40 72 L60 72\" stroke=\"#c9a84c\" stroke-width=\"1.5\"/></svg>",
    "lawgiver": "<svg viewBox=\"0 0 100 100\"><rect x=\"25\" y=\"25\" width=\"50\" height=\"50\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"2\"/><path d=\"M35 38 L65 38 M35 48 L65 48 M35 58 L55 58\" stroke=\"#c9a84c\" stroke-width=\"1.5\"/><circle cx=\"50\" cy=\"70\" r=\"4\" fill=\"#c9a84c\"/></svg>",
    "weaver": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"5\" fill=\"#c9a84c\"/><circle cx=\"28\" cy=\"30\" r=\"3\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"1.5\"/><circle cx=\"72\" cy=\"30\" r=\"3\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"1.5\"/><circle cx=\"28\" cy=\"70\" r=\"3\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"1.5\"/><circle cx=\"72\" cy=\"70\" r=\"3\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"1.5\"/><circle cx=\"50\" cy=\"20\" r=\"3\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"1.5\"/><circle cx=\"50\" cy=\"80\" r=\"3\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"1.5\"/><path d=\"M50 50 L28 30 M50 50 L72 30 M50 50 L28 70 M50 50 L72 70 M50 50 L50 20 M50 50 L50 80\" stroke=\"#c9a84c\" stroke-width=\"1\" opacity=\"0.6\"/></svg>",
    "steward": "<svg viewBox=\"0 0 100 100\"><path d=\"M20 65 Q50 35 80 65\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"2\"/><circle cx=\"50\" cy=\"50\" r=\"8\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"2\"/><path d=\"M50 42 L50 58 M42 50 L58 50\" stroke=\"#c9a84c\" stroke-width=\"1.5\"/><path d=\"M30 75 L70 75\" stroke=\"#c9a84c\" stroke-width=\"1\"/></svg>",
    "explorer": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"30\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"2\" stroke-dasharray=\"3 3\"/><circle cx=\"50\" cy=\"50\" r=\"4\" fill=\"#c9a84c\"/><path d=\"M50 20 L50 30 M50 70 L50 80 M20 50 L30 50 M70 50 L80 50\" stroke=\"#c9a84c\" stroke-width=\"1.5\"/></svg>",
    "wanderer": "<svg viewBox=\"0 0 100 100\"><path d=\"M15 75 Q30 60 45 70 T75 65 Q85 62 85 55\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"2\"/><circle cx=\"15\" cy=\"75\" r=\"3\" fill=\"#c9a84c\"/><circle cx=\"85\" cy=\"55\" r=\"3\" fill=\"#c9a84c\"/><path d=\"M30 40 L40 25 L50 40 M55 35 L65 20 L75 35\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"1.5\" opacity=\"0.6\"/></svg>",
    "networker": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"6\" fill=\"#c9a84c\"/><circle cx=\"22\" cy=\"25\" r=\"4\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"2\"/><circle cx=\"78\" cy=\"25\" r=\"4\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"2\"/><circle cx=\"22\" cy=\"75\" r=\"4\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"2\"/><circle cx=\"78\" cy=\"75\" r=\"4\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"2\"/><path d=\"M50 50 L22 25 M50 50 L78 25 M50 50 L22 75 M50 50 L78 75 M22 25 L78 25 M22 75 L78 75 M22 25 L22 75 M78 25 L78 75\" stroke=\"#c9a84c\" stroke-width=\"1\" opacity=\"0.5\"/></svg>",
    "drifter": "<svg viewBox=\"0 0 100 100\"><path d=\"M20 50 Q35 35 50 50 T80 50\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"2\"/><path d=\"M20 60 Q35 45 50 60 T80 60\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"1.5\" opacity=\"0.7\"/><path d=\"M20 40 Q35 25 50 40 T80 40\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"1\" opacity=\"0.5\"/></svg>",
    "priest": "<svg viewBox=\"0 0 100 100\"><path d=\"M50 15 L50 85\" stroke=\"#c9a84c\" stroke-width=\"2\"/><path d=\"M50 15 L40 35 L60 35 Z\" fill=\"#c9a84c\"/><circle cx=\"50\" cy=\"60\" r=\"12\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"1.5\"/><path d=\"M38 60 L62 60 M50 48 L50 72\" stroke=\"#c9a84c\" stroke-width=\"1\" opacity=\"0.6\"/></svg>",
    "healer": "<svg viewBox=\"0 0 100 100\"><path d=\"M50 20 C35 20 25 35 25 50 C25 70 50 85 50 85 C50 85 75 70 75 50 C75 35 65 20 50 20 Z\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"2\"/><path d=\"M50 40 L50 65 M40 52 L60 52\" stroke=\"#c9a84c\" stroke-width=\"2\"/></svg>",
    "rooter": "<svg viewBox=\"0 0 100 100\"><path d=\"M50 15 L50 55\" stroke=\"#c9a84c\" stroke-width=\"2\"/><path d=\"M50 55 L35 85 M50 55 L65 85 M50 55 L20 80 M50 55 L80 80\" stroke=\"#c9a84c\" stroke-width=\"1.5\"/><circle cx=\"50\" cy=\"25\" r=\"10\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"2\"/><path d=\"M42 20 L58 20 M42 28 L58 28\" stroke=\"#c9a84c\" stroke-width=\"1\"/></svg>",
    "bridge": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"28\" r=\"12\" fill=\"#e8d5a3\"/><circle cx=\"45\" cy=\"26\" r=\"1.5\" fill=\"#1a1a2e\"/><circle cx=\"55\" cy=\"26\" r=\"1.5\" fill=\"#1a1a2e\"/><path d=\"M46 31 Q50 33 54 31\" fill=\"none\" stroke=\"#1a1a2e\" stroke-width=\"1\"/><path d=\"M38 40 L36 75 L50 80 L64 75 L62 40 Z\" fill=\"#b0b0b8\"/><path d=\"M38 40 L62 40\" stroke=\"#d0d0d8\" stroke-width=\"1.5\"/><path d=\"M36 50 L22 48 M64 50 L78 48\" stroke=\"#b0b0b8\" stroke-width=\"2\"/><path d=\"M22 48 Q50 38 78 48\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"1.5\"/><path d=\"M36 75 L33 92 L43 90 M64 75 L67 92 L57 90\" stroke=\"#b0b0b8\" stroke-width=\"3\"/></svg>",
    "alchemist": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"28\" r=\"12\" fill=\"#e8d5a3\"/><circle cx=\"45\" cy=\"26\" r=\"1.5\" fill=\"#1a1a2e\"/><circle cx=\"55\" cy=\"26\" r=\"1.5\" fill=\"#1a1a2e\"/><path d=\"M46 31 Q50 33 54 31\" fill=\"none\" stroke=\"#1a1a2e\" stroke-width=\"1\"/><circle cx=\"44\" cy=\"25\" r=\"4\" fill=\"none\" stroke=\"#8a8a6a\" stroke-width=\"1\"/><circle cx=\"56\" cy=\"25\" r=\"4\" fill=\"none\" stroke=\"#8a8a6a\" stroke-width=\"1\"/><path d=\"M48 25 L52 25\" stroke=\"#8a8a6a\" stroke-width=\"0.8\"/><path d=\"M38 40 L36 75 L50 80 L64 75 L62 40 Z\" fill=\"#2d5a3a\"/><path d=\"M38 40 L62 40\" stroke=\"#4a8a5a\" stroke-width=\"1.5\"/><rect x=\"66\" y=\"48\" width=\"12\" height=\"16\" rx=\"1\" fill=\"#8b6914\" stroke=\"#c9a84c\" stroke-width=\"0.8\"/><path d=\"M68 50 L76 50 M68 53 L76 53 M68 56 L74 56\" stroke=\"#c9a84c\" stroke-width=\"0.5\"/><path d=\"M36 75 L33 92 L43 90 M64 75 L67 92 L57 90\" stroke=\"#2d5a3a\" stroke-width=\"3\"/></svg>",
    "pioneer": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"28\" r=\"12\" fill=\"#e8d5a3\"/><circle cx=\"45\" cy=\"26\" r=\"1.5\" fill=\"#1a1a2e\"/><circle cx=\"55\" cy=\"26\" r=\"1.5\" fill=\"#1a1a2e\"/><path d=\"M47 31 L53 31\" stroke=\"#1a1a2e\" stroke-width=\"1\"/><path d=\"M38 40 L36 75 L50 80 L64 75 L62 40 Z\" fill=\"#8a8a96\"/><path d=\"M38 40 L62 40\" stroke=\"#b0b0c0\" stroke-width=\"1.5\"/><path d=\"M70 22 L70 50\" stroke=\"#8b5a2a\" stroke-width=\"2\"/><circle cx=\"70\" cy=\"18\" r=\"5\" fill=\"#e85555\" opacity=\"0.7\"/><circle cx=\"70\" cy=\"16\" r=\"3\" fill=\"#ffd770\" opacity=\"0.5\"/><path d=\"M36 75 L33 92 L43 90 M64 75 L67 92 L57 90\" stroke=\"#8a8a96\" stroke-width=\"3\"/></svg>",
    "resonator": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"28\" r=\"12\" fill=\"#e8d5a3\"/><circle cx=\"45\" cy=\"26\" r=\"1.5\" fill=\"#1a1a2e\"/><circle cx=\"55\" cy=\"26\" r=\"1.5\" fill=\"#1a1a2e\"/><path d=\"M45 31 Q50 35 55 31\" fill=\"none\" stroke=\"#1a1a2e\" stroke-width=\"1\"/><path d=\"M40 40 L38 75 L50 80 L62 75 L60 40 Z\" fill=\"#d4762a\"/><path d=\"M40 40 L60 40\" stroke=\"#e8a050\" stroke-width=\"1.5\"/><path d=\"M40 45 L18 40\" stroke=\"#d4762a\" stroke-width=\"2.5\"/><path d=\"M60 45 L82 40\" stroke=\"#d4762a\" stroke-width=\"2.5\"/><circle cx=\"18\" cy=\"40\" r=\"3\" fill=\"#e8d5a3\"/><circle cx=\"82\" cy=\"40\" r=\"3\" fill=\"#e8d5a3\"/><path d=\"M38 75 L35 92 L45 90 M62 75 L65 92 L55 90\" stroke=\"#d4762a\" stroke-width=\"3\"/><path d=\"M15 50 Q18 45 15 40 M12 52 Q15 45 12 38\" stroke=\"#ffd770\" stroke-width=\"0.8\" opacity=\"0.4\"/><path d=\"M85 50 Q82 45 85 40 M88 52 Q85 45 88 38\" stroke=\"#ffd770\" stroke-width=\"0.8\" opacity=\"0.4\"/></svg>",
    "flow": "<svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"25\" r=\"12\" fill=\"#e8d5a3\"/><circle cx=\"45\" cy=\"23\" r=\"1.5\" fill=\"#1a1a2e\"/><circle cx=\"55\" cy=\"23\" r=\"1.5\" fill=\"#1a1a2e\"/><path d=\"M46 28 Q50 31 54 28\" fill=\"none\" stroke=\"#1a1a2e\" stroke-width=\"1\"/><path d=\"M36 37 L34 72 L50 78 L66 72 L64 37 Z\" fill=\"#f0ece4\"/><path d=\"M36 37 L64 37\" stroke=\"#e0dcd0\" stroke-width=\"1.5\"/><path d=\"M36 37 L28 40 L34 72 M64 37 L72 40 L66 72\" fill=\"none\" stroke=\"#e8e4dc\" stroke-width=\"1\"/><circle cx=\"38\" cy=\"82\" r=\"3\" fill=\"#e8d5a3\"/><circle cx=\"62\" cy=\"82\" r=\"3\" fill=\"#e8d5a3\"/><path d=\"M20 88 Q35 84 50 88 T80 88\" fill=\"none\" stroke=\"#4cc9f0\" stroke-width=\"1.5\" opacity=\"0.5\"/><path d=\"M15 92 Q35 88 50 92 T85 92\" fill=\"none\" stroke=\"#4cc9f0\" stroke-width=\"1\" opacity=\"0.3\"/><circle cx=\"25\" cy=\"15\" r=\"4\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"0.8\" opacity=\"0.3\"/><path d=\"M75 10 L80 15 L75 20\" fill=\"none\" stroke=\"#c9a84c\" stroke-width=\"0.8\" opacity=\"0.3\"/></svg>"
  }
};
