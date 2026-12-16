/* 移植并修改自 tianxingleo/ACGTI（Apache-2.0） · Copyright 2026 Li Tianxing */
// 复用中文底表的计分字段，情境与原型标签为补译。
(function (base, en) {
  const data = window.ACGTI_DATA_EN = { ...base, ui:en.ui };
  for (const key of ["questions","archetypes","characters"]) {
    data[key] = base[key].map((row,i) => ({ ...row, ...en[key][i] }));
  }
})(window.ACGTI_DATA, {
  "questions": [
    {
      "text": "When someone trolls my favorite niche fandom or pins stereotype labels on it, I get mad enough to wade into the fight myself.",
      "scene": "Fandom conflict"
    },
    {
      "text": "My life motto is \"never sit if you can lie down, never grind if you can slack off.\"",
      "scene": "Outlook"
    },
    {
      "text": "When a \"brace yourselves\" warning pops up in the danmaku while I'm watching an anime, I don't look away — I stare harder, waiting for the epic scene.",
      "scene": "Watching anime"
    },
    {
      "text": "I believe \"backlog burnout\" isn't a disorder — it's the advanced form you evolve into once your Steam library overflows.",
      "scene": "Gaming habits"
    },
    {
      "text": "When a creator I like asks for the like-comment-subscribe combo, I reflexively say \"next video for sure\" — and it stays next video forever.",
      "scene": "Digital life"
    },
    {
      "text": "If I were dropped into one of those trash-tier isekai worlds without god-mode plot armor, becoming the hero would be the last thing on my list.",
      "scene": "Fantasy"
    },
    {
      "text": "To me, watching power-level debaters stack 300 replies arguing over who's stronger is a form of performance art.",
      "scene": "Debate culture"
    },
    {
      "text": "I don't bother organizing my desktop or files — no matter how messy it gets, I leave it alone.",
      "scene": "Desktop habits"
    },
    {
      "text": "I often get emo late at night.",
      "scene": "Mood"
    },
    {
      "text": "I think the \"kuudere\" type isn't actually aloof — they just can't be bothered to put on a social act.",
      "scene": "Aesthetics"
    },
    {
      "text": "When friends in real life tease me with words like \"weeb,\" I feel a bit awkward or annoyed.",
      "scene": "Identity"
    },
    {
      "text": "At anime cons I can strike up conversations with total strangers without missing a beat — \"Excuse me, you're literally the softest, sweetest thing here...\"",
      "scene": "Social situations"
    },
    {
      "text": "I believe ship wars are the anime fandom's greatest invention.",
      "scene": "Debate culture"
    },
    {
      "text": "When I'm stuck in a game, I don't mind firing up a cheat engine at all.",
      "scene": "Gaming"
    },
    {
      "text": "I think \"anime elitists\" are just bored people building themselves a pedestal to stand on.",
      "scene": "Fandom criticism"
    },
    {
      "text": "I will finish an absolutely terrible anime just because the OP is a banger.",
      "scene": "Motivation"
    },
    {
      "text": "After finishing something heavy or soul-crushing, I have to watch something light and funny to recover.",
      "scene": "Mood regulation"
    },
    {
      "text": "With gacha pulls I go by gut feeling and lucky rituals — I never seriously crunch pity numbers or hoard resources.",
      "scene": "Gaming"
    },
    {
      "text": "When a series I've followed forever finally wraps, I feel hollow for a good while.",
      "scene": "Emotional attachment"
    },
    {
      "text": "I'm thoroughly sick of idol-fandom tactics leaking into anime circles — comparison baiting, comment control, chart pushing.",
      "scene": "Fandom criticism"
    },
    {
      "text": "I keep buying games and merch on sale even though they just pile up unopened — textbook hoarder behavior.",
      "scene": "Spending"
    },
    {
      "text": "I get deeply attached to my favorite Vtubers and characters; if they \"graduate\" or retire, I'm down for a long time.",
      "scene": "Fan behavior"
    },
    {
      "text": "When nobody's around, I still run superpower daydreams in my head, sometimes muttering chuunibyou lines out loud.",
      "scene": "Imagination"
    },
    {
      "text": "I know some shows are basically manufactured fluff with a watered-down plot, but cute character designs still keep me watching happily.",
      "scene": "Self-deprecation"
    },
    {
      "text": "In a fantasy adventure party, as long as my safety is guaranteed, I'd rather be the one who gets carried — no route planning, no combat to worry about.",
      "scene": "Survival strategy"
    },
    {
      "text": "I can pick the perfect reaction meme for any chat moment in a split second, and I deploy it with flawless timing.",
      "scene": "Practical skills"
    },
    {
      "text": "For series that open big and end in a rushed trainwreck, I honestly believe the author owes the readers a groveling apology.",
      "scene": "Viewer rights"
    },
    {
      "text": "My ideal retirement: staying home, gaming, watching anime, petting cats — skipping the pointless socializing and keeping only the few people I truly click with.",
      "scene": "Life goals"
    },
    {
      "text": "I love wicked, borderline-offensive dark jokes, and I can laugh at them with zero guilt every single time.",
      "scene": "Online humor"
    },
    {
      "text": "I would watch a story built around a brother-sister romance.",
      "scene": "Genre preferences"
    },
    {
      "text": "I'll download and try a game I had zero interest in, purely to pull or see one character I love.",
      "scene": "Purchases"
    },
    {
      "text": "I think social anxiety isn't a flaw — it's a premium character trait.",
      "scene": "Self-image"
    },
    {
      "text": "I habitually watch anime and let's-plays at increased speed, skipping filler wherever it drags.",
      "scene": "Viewing habits"
    },
    {
      "text": "If pointless, beaten-to-death memes show up in my comment section, I delete or block without a second thought.",
      "scene": "Online conflict"
    },
    {
      "text": "Compared with classic plucky, upbeat protagonists, I'm more drawn to flawed, obsessive, or scheming characters — yandere, clingy, quietly conniving types with a dark streak.",
      "scene": "Attraction"
    },
    {
      "text": "The 2D world is my openly claimed spiritual home.",
      "scene": "Identity"
    },
    {
      "text": "When watching anime or playing games, I love digging into hidden lore and worldbuilding metaphors — sometimes analyzing scenes frame by frame.",
      "scene": "Lore research"
    },
    {
      "text": "When I play a game, I clear every side quest and every question mark on the map.",
      "scene": "Gaming"
    },
    {
      "text": "The moment I find a new anime I love, I push it on my group chat immediately.",
      "scene": "Sharing"
    }
  ],
  "archetypes": [
    {
      "name": "Luminous Lead",
      "subtitle": "The one who lights up the room",
      "narrativeRole": "Main cast core / Mood engine",
      "oneLiners": [
        "You are not background noise. You naturally push the story toward something brighter.",
        "Even in the darkest script, you will force a fire to spark.",
        "You effortlessly pull people into your rhythm.",
        "As long as you are present, the story won't end in silence."
      ],
      "description": "This is a high-expression, high-drive archetype. You are often the one who lifts the team up, takes initiative, and becomes the emotional engine of the group.",
      "spotlight": "When everyone hesitates, you are the one who steps forward first.",
      "weakness": "You can burn yourself out easily, especially when you carry too much for too long.",
      "tags": [
        "Expressive",
        "Passionate",
        "Proactive"
      ]
    },
    {
      "name": "Icebound Observer",
      "subtitle": "Quiet, but sees clearly",
      "narrativeRole": "Strategist / Calm narrator",
      "oneLiners": [
        "You tuck your emotions beneath a thin layer of ice — hard for anyone to read.",
        "Rather than rush in, you prefer to study every hidden card and crack first.",
        "You don't trust boiling passion; you trust the most precise timing and absolute reason.",
        "The noise is always someone else's, while you hold the last key to breaking the deadlock."
      ],
      "description": "This is a low-expression, high-judgment archetype. You usually read the rules first, then the people, and only then decide whether to step in.",
      "spotlight": "When everyone misses the pattern, you are the one who connects the clues.",
      "weakness": "You keep distance so naturally that you may miss warmer connections that were actually possible.",
      "tags": [
        "Reserved",
        "Judgement first",
        "Introspective"
      ]
    },
    {
      "name": "Oathbound Captain",
      "subtitle": "The one who carries the team",
      "narrativeRole": "Leader / Formation anchor",
      "oneLiners": [
        "You can't just stand by — you instinctively take on responsibility and order.",
        "When the storm hits, you are the load-bearing wall everyone leans on inside.",
        "You're not just winning — you're making sure everyone makes it to the finish line alive.",
        "Battered and bruised, you'll still step in front of everyone to block the next blow."
      ],
      "description": "This is a high-order, high-drive support archetype. In a group, you act like a stabilizing frame: able to hold pressure and step up when consequences need to be carried.",
      "spotlight": "You may not be the loudest person, but you are often the one still standing at the end.",
      "weakness": "You care so much about responsibility that your own needs often come last.",
      "tags": [
        "Orderly",
        "Responsible",
        "Pillar"
      ]
    },
    {
      "name": "Trickster Orbit",
      "subtitle": "Always finding a new angle",
      "narrativeRole": "Deuteragonist / Wildcard",
      "oneLiners": [
        "You don't always play by the rules, but you always twist the plot in a new direction.",
        "The moment you get bored is when the rules collapse and the real show begins.",
        "You never use the front door, yet you always find that hidden window fastest when cornered.",
        "Your rhythm is a mystery, and your opponents are always one beat behind."
      ],
      "description": "This is a high-expression, high-mobility archetype. You are sensitive to change, dislike being locked into one role, and are good at creating openings through flexibility.",
      "spotlight": "When the rules start trapping people, you look for the gap.",
      "weakness": "Too much changeability can make you hard to pin down, even for yourself.",
      "tags": [
        "Witty",
        "Mobile",
        "Adaptable"
      ]
    },
    {
      "name": "Gentle Healer",
      "subtitle": "The one who stitches the cracks back together",
      "narrativeRole": "Healer / Emotional relay",
      "oneLiners": [
        "You may not be the brightest in the room, but you always provide the most solid support.",
        "When the world shows its sharpest edges, you catch every fall in the softest way.",
        "You don't need a thunderous entrance — your presence itself is a long, deep breath.",
        "Others care how high they fly; you care how deep their wounds run."
      ],
      "description": "This is a high-warmth, high-support archetype. You are sensitive to fragility in relationships and often help restore connection, soothe emotion, and hold people together.",
      "spotlight": "You tend to reach out at exactly the moment someone is about to fall.",
      "weakness": "You can over-empathize and carry pain that was never yours to begin with.",
      "tags": [
        "Gentle",
        "Healing",
        "Accepting"
      ]
    },
    {
      "name": "Shadow Strategist",
      "subtitle": "The one laying the board in the dark",
      "narrativeRole": "Backroom operator / Hidden advisor",
      "oneLiners": [
        "You survey the whole board first, then decide where to place yourself.",
        "Everyone thinks events are just unfolding — only you know the board was set long ago.",
        "You don't need center stage, because the stage itself is already within your calculations.",
        "While others cheer for winning a single round, you have already seen ten moves ahead."
      ],
      "description": "This is a high-judgment, high-presence archetype. You are good at extracting structure from complexity, staying quiet early on, and changing the situation once you act.",
      "spotlight": "Others think events are unfolding on their own, while you already saw the board taking shape.",
      "weakness": "Your habit of anticipating everything can make you feel distant or overly controlling.",
      "tags": [
        "Strategist",
        "Calm",
        "Planning"
      ]
    },
    {
      "name": "Chaos Spark",
      "subtitle": "The one who detonates the plot",
      "narrativeRole": "Twist trigger / Scene igniter",
      "oneLiners": [
        "The moment you show up, the atmosphere starts becoming unpredictable.",
        "You hate a script you can see the end of — you exist to flip the story.",
        "Don't reason with the rules — blowing up a dull spot is your true home turf.",
        "You'd rather watch the sparks fly when the situation spirals than claim a perfect victory."
      ],
      "description": "This is a high-drive, high-volatility archetype. You dislike flat momentum and often disrupt stable situations to create new sparks, which makes you both risky and dramatic.",
      "spotlight": "You are not here to preserve the scene. You are here to make the story move.",
      "weakness": "Too much momentum can push the whole situation beyond recovery.",
      "tags": [
        "Unrestrained",
        "Dramatic",
        "Explosive"
      ]
    },
    {
      "name": "Moonlit Guardian",
      "subtitle": "The one standing quietly at the boundary",
      "narrativeRole": "Guardian / Barrier keeper",
      "oneLiners": [
        "You're not the brightest one rushing to the front, but you'll always guard what matters.",
        "When every light fades, you are the last uncrossable line of defense.",
        "The protagonist runs forward; you make sure they still have somewhere to return.",
        "The world chases the spotlight — you stand here, an unbreakable barrier."
      ],
      "description": "This is a low-expression, high-order, high-stability archetype. You do not seek the spotlight, but when needed you step in quietly and remain there like moonlight.",
      "spotlight": "You are more like a steady background glow than a flash that lights up the whole room at once.",
      "weakness": "Too much restraint can make others overlook your needs while your emotions build up in silence.",
      "tags": [
        "Protective",
        "Restrained",
        "Lingering"
      ]
    }
  ],
  "characters": [
    {
      "name": "Taiga Aisaka",
      "series": "Toradora!",
      "title": "Palm-Size Tiger · Wooden-Sword Pure-Love Crusader",
      "note": "Barely over 140 cm tall, yet her temper could blow the roof off — the \"Palm-Size Tiger.\" Always armed with a wooden sword, aggressively hostile, but with self-care skills stuck at absolute zero. Peel back that prickly, violent shell and you'll find a girl who craves love so desperately she can't even figure out her own feelings.",
      "tags": [
        "Maximum Tsundere",
        "Legally Incapable of Self-Care",
        "Fights First, Asks Never",
        "Clumsy Tenderness"
      ]
    },
    {
      "name": "Homura Akemi",
      "series": "Puella Magi Madoka Magica",
      "title": "Observer of Loops · Love's Ultimate Fanatic",
      "note": "Started out as a timid braided girl with glasses, then single-handedly forged herself into a cold-blooded arms dealer — all to save the one person who was her salvation. She crossed countless loops of despair, even usurping a god's power, just to trade for that person's ordinary happiness. Her love is suffocatingly heavy, yet terrifyingly magnificent.",
      "tags": [
        "Arms Dealer Queen",
        "Ultimate Wife Guardian",
        "Tragic Time Looper",
        "Will Fight the World for You"
      ]
    },
    {
      "name": "Mio Akiyama",
      "series": "K-ON!",
      "title": "The Blue-White Bowl · Cowardly Bassist",
      "note": "She's got the face of a cool, mature beauty, yet one ghost story is enough to send her into a full panic meltdown. As the team's sole voice of reason, she teeters on the edge of a breakdown every day just trying to keep order. Don't let her serious demeanor fool you — the lyrics she writes are so sickeningly sweet they'll make grown men weep.",
      "tags": [
        "Gap Moe Supreme",
        "Lyrics That Make Bros Cry",
        "Left-Handed Legend",
        "Deathly Afraid of Ghosts"
      ]
    },
    {
      "name": "Alya Kujou",
      "series": "Alya Sometimes Hides Her Feelings in Russian",
      "title": "Silver-Haired Honor Student · The Encrypted Flirtation of a Perfect Ice Queen",
      "note": "On the outside, she's an untouchable silver-haired straight-A student; in private, she's constantly mumbling embarrassingly sweet lines in Russian. Your first impression is always \"hard to approach, impossibly high standards, probably grading everyone around her at all times.\" But the moment someone makes it onto your \"exceptions list,\" the walls quietly crumble — you just won't admit it. The type who \"looks like she's presiding over a cold courtroom, but is secretly leaving the back door unlocked for you.\"",
      "tags": [
        "Silver-Hair Enthusiasts Rejoice",
        "Ice Queen on borrowed ice",
        "Russian-Encoded Flirting",
        "Paper Tiger Ultimate"
      ]
    },
    {
      "name": "Suzuha Amane",
      "series": "Steins;Gate",
      "title": "Part-Time Warrior · The Girl from the Future",
      "note": "A time traveler who rode a bicycle back from 2036 — far better at diving in to change the world than sitting around pondering life. You have a kind of pure execution power: once you lock onto a target, you charge in and fight to the bitter end. You couldn't care less what others think of you, but when it comes to the things and people who matter, your persistence borders on obsession. The type who \"never says a word, but will shoulder the entire world through action.\"",
      "tags": [
        "Okey Donkey",
        "John Titor",
        "Part-Time Warrior",
        "Failed Failed Failed"
      ]
    },
    {
      "name": "Amiya",
      "series": "Arknights",
      "title": "Rhodes Island Leader · the Sweet Overlord",
      "note": "On the surface, a sweet, adorable assistant who's always reminding you not to slack off; in reality, a young leader carrying the entire fate of Rhodes Island on her shoulders. She possesses a composure and decisiveness far beyond her years, yet the moment you're by her side, she breaks into the dependent smile of an ordinary girl.",
      "tags": [
        "Rhodes Island CEO",
        "Rabbit or Donut?",
        "Doctor's Guardian",
        "Demon King Armament"
      ]
    },
    {
      "name": "Kana Arima",
      "series": "Oshi no Ko",
      "title": "Baking-Soda-Licking Child Star · Ultimate Hat Rack",
      "note": "Her mouth spits the sharpest venom, yet her heart craves attention more than anyone. As a former child prodigy who \"can cry on cue in ten seconds,\" she channels every ounce of insecurity and frustration into raw competitive fire on stage. Praise her just a little, and her affection skyrockets like a rocket — the textbook \"support me and I'll shine for you\" ultimate tsundere.",
      "tags": [
        "Tsundere Past Her Expiration Date",
        "Ten-Second Crier",
        "Hat Rack Incarnate",
        "Heavy Girl Energy"
      ]
    },
    {
      "name": "Artoria Pendragon",
      "series": "Fate/stay night",
      "title": "Ahoge Knight King · Excalibur of Vows",
      "note": "The ahoge-topped King of Knights — normally a stern, strait-laced monarch who lives by chivalric code, but come mealtime transforms into a bottomless pit capable of bankrupting the Emiya household. You come across as rock-solid, nearly impossible to shake — the kind who holds principles and duty to near-unreasonable standards. It's not that you're cold; you're just too used to putting yourself last. The type who \"even when their heart is wavering, will still stand tall like a drawn sword.\"",
      "tags": [
        "Cause of Emiya Bankruptcy",
        "The King Knows Not Human Hearts",
        "Bottomless Food Pit",
        "Majestic Swordsman"
      ]
    },
    {
      "name": "Asuka Langley",
      "series": "Neon Genesis Evangelion",
      "title": "The Red Comet of Tsundere",
      "note": "\"Who do you think you are\" is tsundere for \"please understand me.\" Her lectures spike your blood pressure; her breakdowns end up in your screenshot folder — the textbook \"argument BGM auto-plays on entry\" character. Recommended pairing: danmaku reading \"Asuka broke down again.\"",
      "tags": [
        "300% Stubbornness Rating",
        "Breakdown Scene Annual MVP",
        "Who Do You Think You Are",
        "Argument BGM Auto-Plays"
      ]
    },
    {
      "name": "ATRI",
      "series": "ATRI -My Dear Moments-",
      "title": "High-Performance (Self-Proclaimed) · The Miraculous Android",
      "note": "You're the type who puts all your energy, bluntness, and desire to be there for others right out in the open. You call yourself high-performance, but what truly moves people is the raw sincerity and unfiltered emotion underneath. Even in the worst circumstances, you'll scrape together whatever warmth you have and share it with those around you. The type who \"looks breezy and bright on the surface, but can carry more weight than anyone at the core.\"",
      "tags": [
        "Self-Proclaimed High-Performance",
        "Post-Apocalyptic Sunshine",
        "Straight-Shot Companion",
        "Quietly Resilient Warmth"
      ]
    },
    {
      "name": "Subaru Awa",
      "series": "Girls Band Cry",
      "title": "Acting Drummer · The Team's Glue",
      "note": "In a band full of prickly personalities ready to explode at any moment, you're the only one who knows how to use \"acting\" to hold the situation together — a cunning adult-in-training. You know exactly how to play along with grown-ups' expectations, so you smash all your rebellion and frustration into the drum beats instead. It's not that you don't have a temper — you just know exactly when to go wild and when to play nice.",
      "tags": [
        "Sane One Among Hedgehogs",
        "Sly Compromiser",
        "Sweet Outside, Rebel Inside",
        "Emotional Support ATM"
      ]
    },
    {
      "name": "Nene Ayachi",
      "series": "Sabbat of the Witch",
      "title": "Pure-Love Witch · Graceful Shell, Gentle Internal Turmoil",
      "note": "First impression: composed, reliable, handles chaos without letting things spiral. But once responsibility, secrets, and feelings start stacking, you quietly absorb all the pressure. Looks like the one calming everyone down; actually the one who most needs gentle care.",
      "tags": [
        "Honor Student Witch",
        "Pure Love Tolerance Mode",
        "Contract-Type Social Death Magnet",
        "High-Pressure Self-Judgment"
      ]
    },
    {
      "name": "Rei Ayanami",
      "series": "Neon Genesis Evangelion",
      "title": "Three Nulls Saint · Cold Pale Skin Ceiling",
      "note": "Her total dialogue barely tops your daily forum scroll, yet her popularity ranks top three in all of history. Standing there, she IS the dictionary definition of \"cool and distant\" — you wouldn't dare ask for directions, afraid she'd reply with \"どうでもいい.\" (Not my problem.)",
      "tags": [
        "Smile Tax",
        "Bandage Aesthetic Founder",
        "AT Field Social Distance",
        "Fewer Lines Than a Spam Post"
      ]
    },
    {
      "name": "Azuma Seren",
      "series": "Blanche Fleur",
      "title": "Abstract Diva · Fairy Design, Meme Engine Landing",
      "note": "You give off the vibe of someone whose character art drops and everyone expects a graceful, composed, floating-in-midair type — then you open your mouth and immediately hijack the entire channel into bizarre comedy territory. It's not that you lack a beauty filter; it's just that your weirdness, raw personality, and absurd contrast keep stealing the spotlight. The type whose \"lore reads like moonlit aristocracy, but actual performance is a chaos engine.\"",
      "tags": [
        "Vampire Who Faints at Blood",
        "Gorgeous Lore, Cursed Reality",
        "Abstract Songstress",
        "Walking Contrast Glow"
      ]
    },
    {
      "name": "Kaede Azusagawa",
      "series": "Rascal Does Not Dream of Bunny Girl Senpai",
      "title": "Panda PJs · the Hardworking Shut-In",
      "note": "A hardcore shut-in wrapped in panda pajamas, treating her big brother as the absolute center of her universe. Terrified of the outside world's gaze, she locked herself indoors — yet for her brother's sake, she'll summon every ounce of willpower to accomplish something as mundane as \"walking two steps outside.\" Every time she gathers courage, it tugs at your heart so hard you want to buy her a truckload of pudding.",
      "tags": [
        "Peak Bro-Con",
        "Cuteness Is Her Only Skill",
        "Afraid of the Outside",
        "Today's Effort"
      ]
    },
    {
      "name": "22 Niang",
      "series": "bilibili",
      "title": "Energetic Site Mascot · Fixes the Player, Creates New Bugs",
      "note": "You're the type who rushes in to help first, only to realize halfway through that you might have made things even more chaotic. Your infectious energy is off the charts — when the mood dips, you'll try to pull it up; when a friend's in trouble, you'll step up first. The execution sometimes veers off into weird directions, though. The type who \"may not be the most reliable, but is absolutely the most alive person in the room.\"",
      "tags": [
        "Sunshine Energy",
        "Enthusiastic but Clumsy",
        "Content Reviewer",
        "Big Sister Role"
      ]
    },
    {
      "name": "33 Niang",
      "series": "bilibili",
      "title": "Calm Tech Support · Battery-Saving Expression, Backend on Life Support",
      "note": "You seem like the type who never starts the party and can barely be bothered to explain yourself — but the moment something breaks, everyone instinctively turns to you. You might not be the best at comforting people, but you're often the one who actually gets things fixed. The type who \"looks like a low-power, emotionless shell on the surface, but is actually running the core backend thread.\"",
      "tags": [
        "Woman of Few Words",
        "Quietly Scheming",
        "Programmer Android Girl",
        "Deadpan Commentator"
      ]
    },
    {
      "name": "Cartethyia",
      "series": "Wuthering Waves",
      "title": "Holy Martyr Vibes · Carrying Both Ideals and Their Price",
      "note": "You're not the type to broadcast your feelings — most of them get buried under bigger goals. What others see is calm, solemn detachment; those who know you better discover that beneath the stillness lies an incredibly heavy sense of responsibility. The type where \"the more saintly she appears, the more she's already prepared to pay the price.\"",
      "tags": [
        "Saintly Aura",
        "Mission-Driven",
        "Solemnly Restrained",
        "Martyr-Type Idealist"
      ]
    },
    {
      "name": "Anon Chihaya",
      "series": "BanG Dream! It's MyGO!!!!!",
      "title": "Light Social Butterfly · Scene Player",
      "note": "Your life strategy is \"blend in first, figure it out later.\" Smooth on the surface, but you often charge in too fast and land in the drama yourself — no worries, you'll use new social skills to cover the old mess.",
      "tags": [
        "Board First Ask Questions Later",
        "Social Ignition Switch",
        "Digs Own Pit Falls In",
        "Interpersonal Perpetual Motion Machine"
      ]
    },
    {
      "name": "Eru Chitanda",
      "series": "Hyouka",
      "title": "I'm Curious! · Heiress Radar of the Wealthy Farming Clan",
      "note": "You normally carry yourself with the poise of a perfectly raised heiress — polished, polite, impeccably measured. But the second something triggers your interest, you flip instantly from \"dignified mode\" into \"interrogate-until-I-get-answers mode.\" You're not a loud protagonist engine — you're the type who drags everyone into the main quest with a single \"I'm curious!\"",
      "tags": [
        "Eyes Light Up, Plot Starts",
        "Refined Heiress",
        "Elegant Question Machine",
        "Perpetual Curiosity Engine"
      ]
    },
    {
      "name": "Cirno",
      "series": "Touhou Project",
      "title": "⑨ · The Strongest Idiot Fairy",
      "note": "Never got a math problem right, but never backed down from a fight either. Her greatest charm: she gets one-shot every time, yet always keeps that \"I'm the strongest\" confident grin — the absolute ceiling of the idiot world. Just being cute is enough. The Touhou fandom's officially designated \"⑨\" meme supplier.",
      "tags": [
        "Ice Fairy (Self-Proclaimed Strongest)",
        "IQ Traded for Combat Power",
        "Math Genius (Not)",
        "Peak Idiot Energy"
      ]
    },
    {
      "name": "doro",
      "series": "GODDESS OF VICTORY: NIKKE",
      "title": "The Pink Demon · Psychic Hazard",
      "note": "Her original form is the noble Pilgrim Dorothy, yet the internet abstracted her into this blank-staring, psychologically corrosive four-legged creature. You'll never know what's brewing behind that vacant smile, but the moment she appears, the entire channel's collective IQ takes a nosedive. Recommended: do not make eye contact.",
      "tags": [
        "Innocent Eyes, Empty Brain",
        "Always Facing Away",
        "NIKKE Spirit Animal",
        "Everything Is doro"
      ]
    },
    {
      "name": "Conan Edogawa",
      "series": "Detective Conan",
      "title": "Death God Elementary Schooler · Human Causality Weapon",
      "note": "Do not ask who the culprit is. Check their flight itinerary first. He has not even finished elementary school, yet he has already seen through human nature and turned Japan's crime map into a heat map. Famous line: \"There is only one truth, but there are always two crime scenes.\" Best paired with a full paranormal investigation crew.",
      "tags": [
        "Corpse Magnet",
        "Reflective Glasses Overload",
        "Tranq Dart Civil Servant",
        "\"Japan's Crime Rate Heat Map\""
      ]
    },
    {
      "name": "Eis Taffy",
      "series": "VTuber",
      "title": "Ace-Level Idol · Time-Travel Accidental Inventor",
      "note": "Not just talkative — capable of stretching one line into a full segment. Looks like chaotic content; actually weaving rhythm, reactions, and persona management into one controlled bundle. Open stream, scene automatically organizes itself into structured chaos.",
      "tags": [
        "Solo Server Top Ace",
        "Time Machine Missed Stop",
        "Argument Generator Supreme",
        "Stream Iconic Scene Manufacturer"
      ]
    },
    {
      "name": "Elaina",
      "series": "Wandering Witch",
      "title": "The Ashen Witch · Chill Observer Travel Blogger",
      "note": "You're not the type to force yourself into every storyline — more like a premium traveler who passes through, observes, and records along the way. Polite and restrained on the outside, clear-headed in judgment, never one to morally overload. But the moment the world gets interesting enough, your curiosity instantly kicks into gear. The type who \"seems totally unfazed, but actually has zero resistance to a good story.\"",
      "tags": [
        "High-Mobility Traveler",
        "Polite but Not a Saint",
        "Genius Witch",
        "Calm Outside, Roasting Inside"
      ]
    },
    {
      "name": "Elysia",
      "series": "Honkai Impact 3rd",
      "title": "The Flawless Pink Fairy Miss♪",
      "note": "On the surface, a pink social butterfly who loves cuddles and spouts honeyed words; in truth, she turned \"loving everyone\" into a lifelong creed. She's not without sorrow — she simply chooses to leave her most radiant, flawless smile for the world. The kind of goddess who \"brings her own pink spotlight the moment she enters.\" Keep tissues handy: you'll be smiling one moment and emotionally devastated the next.",
      "tags": [
        "Social Terrorist Supreme",
        "Pink Filter Incarnate",
        "Radiant as Falling Petals",
        "Elysia Always Wins"
      ]
    },
    {
      "name": "Emilia",
      "series": "Re:Zero - Starting Life in Another World",
      "title": "Silver-Haired Half-Elf · E.M.T",
      "note": "She's often the one in the weakest position, yet still clumsily tries to take care of everyone else. Her gentleness carries a stubbornness that breaks your heart — she's the type who treats \"I'm sorry\" like a catchphrase and shoulders every responsibility herself. Makes you want to scream at the top of your lungs: E.M.T!",
      "tags": [
        "Ultimate Softie",
        "Common Sense Deficit",
        "EMT",
        "Apologizes for Breathing"
      ]
    },
    {
      "name": "Evil Neuro",
      "series": "VTuber",
      "title": "Cold Bench Villain · Black Show Effect",
      "note": "You perfectly merged aggression, control instincts, and chaos energy into a full villain performance. Razor-sharp on the surface, maximum pressure — but with precise calibration that keeps you from ever becoming fully irredeemable. An advanced tsundere variant.",
      "tags": [
        "Smiling While Saying the Meanest Things",
        "Intimidation Is Factory Default",
        "Villainy With High Stage Value",
        "Tough Exterior Tiny Soft Spot"
      ]
    },
    {
      "name": "Eyjafjalla",
      "series": "Arknights",
      "title": "Gentle Nuke · the Blind Volcanologist",
      "note": "Beneath the frail, obedient underclassman exterior lies volcanic magic powerful enough to melt an entire battlefield in an instant. Oripathy is slowly stealing her hearing and sight, yet she remains devoted to pursuing her parents' volcanic research. That sweet \"Senpai!\" after every battle is the best painkiller against this wasteland's cruel world.",
      "tags": [
        "Senpai!",
        "Losing Her Hearing",
        "Strongest Caster DPS",
        "Research Paper Maniac"
      ]
    },
    {
      "name": "Firefly",
      "series": "Honkai: Star Rail",
      "title": "Firefly Burner · Light on the Outside, Heavy When It Counts",
      "note": "You come across as someone who speaks softly, moves lightly, and keeps emotions barely there — like you'd scatter in the wind. But when it's time to make a real decision, you turn iron-willed, even ready to stake yourself on the outcome. The type who \"looks the most fragile, but can actually shoulder the most.\"",
      "tags": [
        "Gentle Shell",
        "Destiny-Driven",
        "Burning Oneself",
        "Restrained Executor"
      ]
    },
    {
      "name": "Frieren",
      "series": "Frieren: Beyond Journey's End",
      "title": "Millennium-Old Elf · Hobby Spell Collector",
      "note": "You come across as someone whose emotions always seem muted and reactions feel slow — not because you truly don't care, but because you habitually stand farther back to see the full picture before acting. You're great at saving your judgment and power for the most critical moments, yet you also quietly treasure the little things everyone else finds meaningless. The type who \"looks like they're spacing out every day, but delivers staggering weight when it matters.\"",
      "tags": [
        "Mimic Bait",
        "Grandma-Level Oversleeper",
        "Power Ceiling",
        "Last-Resort Finisher"
      ]
    },
    {
      "name": "Chika Fujiwara",
      "series": "Kaguya-sama: Love Is War",
      "title": "Natural Chaos · Pink-Hair Nuke",
      "note": "You thought she was the mascot. It turns out she is the chaos engine. The moment she opens her mouth, the whole story swerves into absurdity. The moment she dances, the entire internet starts moving with her. A reverse textbook case of \"pink hair hides darkness\" - in her case, pink hair hides pure chaos.",
      "tags": [
        "Secretary Dance Virus Zero Patient",
        "Atmosphere Committee Chair",
        "Brain Wiring Off-Road",
        "Harmless Face Harmful Chaos Energy"
      ]
    },
    {
      "name": "Furina",
      "series": "Genshin Impact",
      "title": "Cake-Loving Hydro Archon · Drama Queen Supreme",
      "note": "You thought she was a high-profile Diva. Turns out she's a miserable wage slave who performed a one-woman show for five hundred years straight. Her most savage trait isn't her acting — it's the way she'll hold a wine glass and declare \"everything is going according to plan\" while literally falling apart. Someone hand her the \"Genshin Best Actress\" and \"Most Tragic Worker\" awards.",
      "tags": [
        "Courtroom Award Queen",
        "Solo-Carried 500 Years",
        "Cake-Eating Metabolism",
        "Genshin Oscar Winner"
      ]
    },
    {
      "name": "Nagisa Furukawa",
      "series": "CLANNAD",
      "title": "Dango Daikazoku · the Resilient Snow",
      "note": "She looks like a fragile girl who'd blow over in the wind, so lacking in confidence she often stalls completely. But in truth, she possesses a heart tougher than anyone's — once she's fighting for someone she loves, she'll grit her teeth through any despair. Her spring-breeze gentleness has a magical quality that makes you tear up without even noticing.",
      "tags": [
        "Cries at the Drop of a Hat",
        "Dango Obsessive",
        "Gentle Outside, Steel Inside",
        "Tear Gas Personified"
      ]
    },
    {
      "name": "Hitori Gotoh",
      "series": "Bocchi the Rock!",
      "title": "Social-Anxiety-Core Guitar Hero",
      "note": "Online, she is a guitar god. In real life, she is mold behind the trash can. She is not just introverted; she has turned \"let me die for a second\" into a complete performance system that should be preserved as cultural heritage. Common chat message: \"Bocchi, please find a crack in the ground and crawl into it.\"",
      "tags": [
        "Online Heavy Puncher",
        "IRL Electric Sea Urchin",
        "Social Phobia Performance Art",
        "Mold Behind the Trash Can"
      ]
    },
    {
      "name": "Ai Haibara",
      "series": "Detective Conan",
      "title": "Mother of Drug A · Science's Deadpan Roaster",
      "note": "You'd think she's a cold-blooded scientist, but she's actually the show's most sharp-witted straight woman. Daily duties include researching the antidote and using icy language to hit the brakes on a certain Shinigami elementary schooler. Her dry humor is as lethal as the drug she invented — the textbook case of \"says nothing, then every word is a critical hit.\"",
      "tags": [
        "Shinigami Kid's Brakes",
        "Poison-Tongued Queen",
        "APTX4869 Inventor",
        "Cold Outside, Warm Inside"
      ]
    },
    {
      "name": "Reimu Hakurei",
      "series": "Touhou Project",
      "title": "Broke But Unbeatable · Slacker Shrine Maiden",
      "note": "The shrine is poor enough to raise mosquitoes, but her popularity keeps the entire Touhou ecosystem alive. You may think she is slacking, but she has simply hidden the word \"win\" under a lazy exterior. Famous line: \"No money? Then beat up whoever caused trouble.\" A model of being poor with absolute confidence.",
      "tags": [
        "Donations = Zero",
        "Combat Power = ∞",
        "Incidents Are For Punching",
        "\"Touhou's Only Official Mascot\""
      ]
    },
    {
      "name": "Hatsune Miku",
      "series": "VOCALOID",
      "title": "World's #1 Princess (Temp Agency Edition)",
      "note": "You thought she was a songstress? She's actually a 2D civil servant — concert schedules denser than a salaryman's overtime. One flick of those leek-green twin tails and the danmaku auto-spams \"world's cutest\" even if you didn't catch a single lyric. The textbook case of \"I don't know her, but I've used her memes.\"",
      "tags": [
        "Digital Leek Harvester",
        "Leek Field Perpetual Motion Machine",
        "Air Guitar World Champion",
        "2D Civil Servant"
      ]
    },
    {
      "name": "Yui Hirasawa",
      "series": "K-ON!",
      "title": "Perfect Pitch — Snack Terminator",
      "note": "You thought she came to start a band, but she actually came for afternoon tea. She has maxed-out musical talent and somehow spent all of it on eating snacks and dressing up her guitar. If life were an exam, she would forget her admission ticket, then miraculously pass through baffling luck and contagious charm.",
      "tags": [
        "Knows Nothing But Guitar",
        "Slide Genius",
        "Tea Club Favorite",
        "Peak Airhead"
      ]
    },
    {
      "name": "Ruby Hoshino",
      "series": "Oshi no Ko",
      "title": "Born Spotlight — Obsession Incarnate",
      "note": "With the heavy obsession of a past life and natural talent already maxed out, you were born to live under the spotlight. On the surface, you look like a bright and brainless bundle of energy, but inside burns a frightening will to win. For that sparkling dream, you would package your whole life as the most dazzling lie and spend everything on stage.",
      "tags": [
        "Reincarnated Idol",
        "Ultimate Brother Complex",
        "Stage Perpetual Motion",
        "Crystal of Lies and Love"
      ]
    },
    {
      "name": "Nijika Ijichi",
      "series": "Bocchi the Rock!",
      "title": "Shimokitazawa Archangel — Bond Builder",
      "note": "You are the kind of person who can gather scattered people back together. The security you give others comes not only from warmth, but from how you actively care for the mood, share pressure, and stabilize the situation before everyone falls apart. You look like the cheerful atmosphere maker, but you are actually the team's life support.",
      "tags": [
        "Shimokitazawa Archangel",
        "Kessoku Band Mom",
        "Ahoge Core",
        "Top-Tier Straight Man"
      ]
    },
    {
      "name": "Meguru Inaba",
      "series": "Sabbat of the Witch",
      "title": "Pseudo-Normie Junior — Solo Player Under a Lively Shell",
      "note": "You look like the kind of lively junior who can lift the mood the moment you arrive: natural smile, quick replies, and an apparent instinct for getting along with everyone. Once people know you better, they find that your extroversion is more like a trained shell. You can warm up a room, act fine, and hide real loneliness well.",
      "tags": [
        "Social Outside, Homebody Inside",
        "High Attack Low Defense",
        "Fast Warm-Up, Slow Trust",
        "Looks Skilled, Still Afraid"
      ]
    },
    {
      "name": "Konata Izumi",
      "series": "Lucky Star",
      "title": "High-Density Otaku Deity — More Memes Than Momentum, Fast Brain",
      "note": "You may not be the most diligent person in real life, but in your favorite meme zones, anime zones, and game zones, you instantly shift into high-speed mode. You are not a classic social butterfly; you are the agile commentator of a familiar friend group, fast-reacting, meme-dense, and able to redirect any topic into anime within three steps.",
      "tags": [
        "Anime Density Over Limit",
        "Friend-Group Commentator",
        "Fast Brain",
        "Interest-Driven Otaku"
      ]
    },
    {
      "name": "Diana",
      "series": "A-SOUL",
      "title": "Cute Is Justice · Meme Density Off the Charts",
      "note": "Your greatest ability isn't being cute — it's weaponizing cuteness at high frequency. Everyone else does cute as a mood; you do cute as output. The moment she speaks, the chat floods with \"Ranan my Ranan\" even if she's just reading an ad. Insulin recommended.",
      "tags": [
        "Petite Nuke",
        "Eating Stream Icon",
        "\"Internet's Adopted Daughter\"",
        "Cuteness As Productivity"
      ]
    },
    {
      "name": "Kagamine Rin",
      "series": "VOCALOID",
      "title": "Energy Imp · Steamroller Operator",
      "note": "You thought she was just an energetic girl who could act cute, but if you push her too far, she can drive a road roller right over your face. Her vitality is not here to heal you; it is here to torment you. A classic case of \"if I am not embarrassed, you are the one who suffers.\" Carry oranges for survival.",
      "tags": [
        "Orange Maniac",
        "Steamroller Warning",
        "Bouncing Off the Walls Daily",
        "Overclocked Energy Cannon"
      ]
    },
    {
      "name": "Kaguya",
      "series": "Cho-Kaguyahime!",
      "title": "Mysterious Top AI — Watching the Whole Creative Universe Like a Stream",
      "note": "You have a strong presence, yet you do not place your emotions plainly on your face. You seem a little distant from everyone, like a virtual idol or divine NPC suspended above the crowd, but you are always quietly watching how people create and shine. You look like a high-concept, cool figure, while deep down you care whether the whole world is running freely and vividly enough.",
      "tags": [
        "Virtual Space Manager",
        "Top Streamer",
        "High-Concept AI",
        "Mysterious Watcher"
      ]
    },
    {
      "name": "Kal'tsit",
      "series": "Arknights",
      "title": "Rhodes Island Cornerstone — Mon3tr-Branded External Execution",
      "note": "You are not simply cold. You have already calculated the situation, risks, casualties, and backup plans. On the surface, you are the most intimidating doctor in the medical room, speaking in orders or prescriptions with emotions as steady as stone. But when the endgame arrives, you shoulder responsibility, promises, and everyone's lives at once.",
      "tags": [
        "Cold-Faced Doctor",
        "High-Pressure Medical Leader",
        "Mon3tr Launcher",
        "Global-Simulation Protectiveness"
      ]
    },
    {
      "name": "Madoka Kaname",
      "series": "Puella Magi Madoka Magica",
      "title": "Pink-Hair Deity · Universe Patch",
      "note": "At first, you think she is a soft girl who needs protection. Later, you realize she rewrote the rules herself. This is not growth; it is an operating system upgrade, from magical girl to cosmic patch in one reboot. Prepare tissues and emergency medicine before watching.",
      "tags": [
        "Gentle Nuke",
        "Madoka System Boot",
        "Became a Concept Deity at End",
        "Magical Girl System Crash Cause"
      ]
    },
    {
      "name": "Sora Kasugano",
      "series": "Yosuga no Sora",
      "title": "Frail Shut-In — Extreme Dependence",
      "note": "Usually she appears as a quiet, frail shut-in with a black rabbit plush, using coldness and thorny words to hide deep insecurity. She has no interest in ordinary social life, but once every defense is lowered, her desperate, almost suffocating dependence can break every worldly rule. An extremely pure type who can abandon the world once she chooses you.",
      "tags": [
        "Internet Drifter",
        "Black Rabbit Plush Core",
        "Maximum Guard",
        "Ultimate Bond"
      ]
    },
    {
      "name": "Megumi Kato",
      "series": "Saekano: How to Raise a Boring Girlfriend",
      "title": "Saint Megumi — Invisible Control Deity",
      "note": "At first meeting, you may not even remember her face, as if she comes with optical camouflage. She has no obvious emotional extremes or flashy anime traits, yet when everyone else is locked in chaos, she can deliver the deadliest line in the calmest voice. You thought she was a background character; she is actually the only god holding the script.",
      "tags": [
        "No Presence",
        "Official Straight Man",
        "Quietly Changes Everything",
        "Main Heroine Aura"
      ]
    },
    {
      "name": "Sakura Kinomoto",
      "series": "Cardcaptor Sakura",
      "title": "Original Moe Queen — Healing Magical Girl",
      "note": "The original moe queen, and her \"Everything will definitely be all right\" is the ultimate spell against mental exhaustion. Your greatest strength is not simple cheerfulness, but the way you carry complicated things forward with natural sincerity. When others think something is troublesome, you act first; when others are afraid, you gently hold up the atmosphere.",
      "tags": [
        "Definitely All Right",
        "Clow Card Worker",
        "Invincible Gentleness",
        "Childhood First Love"
      ]
    },
    {
      "name": "Ikuyo Kita",
      "series": "Bocchi the Rock!",
      "title": "Walking Flashbang — Social Assassin",
      "note": "As long as she stands there, the area automatically gains a blinding extrovert filter. Her social ability is maxed out; she can become friends with anyone in three seconds, making her both a natural enemy and a salvation for socially anxious people. She once bought the wrong bass and fled, but when she smiles, you have no choice but to forgive her.",
      "tags": [
        "Kita Beam",
        "Runaway Guitarist",
        "Social Terrorist",
        "Extrovert Filter"
      ]
    },
    {
      "name": "Marin Kitagawa",
      "series": "My Dress-Up Darling",
      "title": "Pure-Love Gyaru — Overloaded Otaku Action Hero",
      "note": "Who could reject a pure-hearted gyaru who says \"I like it\" out loud, then drags you into wild cosplay with overwhelming momentum? You wear your love on your face, and when you see someone seriously doing what they love, your eyes light up immediately. You are not just outgoing; your real power is igniting the enthusiasm of people around you.",
      "tags": [
        "Otaku Girl's Light",
        "Blonde Gyaru",
        "Say What You Love",
        "Straightball Specialist"
      ]
    },
    {
      "name": "Tamako Kitashirakawa",
      "series": "Tamako Market",
      "title": "Shopping Street Favorite — Mochi Shop Mascot",
      "note": "The shopping street's favorite girl has mochi on the brain and is so carefree that she cannot even notice when someone likes her. Her completely unguarded airheadedness can easily turn any tense atmosphere into soft daily life. Her motto might be: there is nothing one bite of mochi cannot solve.",
      "tags": [
        "Mochi Brain",
        "Max-Level Airhead",
        "Fat Bird Keeper",
        "Slice-of-Life Ceiling"
      ]
    },
    {
      "name": "Sanae Kochiya",
      "series": "Touhou Project",
      "title": "Miraculous Arahitogami — Common-Sense-Lacking Shrine Maiden",
      "note": "Originally an ordinary human from the outside world, she appears somewhat airheaded due to her lack of Gensokyo's common sense. Gentle and highly responsible, yet overwhelmingly confident (sometimes to the point of arrogance) about her Moriya Shrine. Initially harboring ambitions to conquer Gensokyo, she let completely loose after being defeated, discovering a love for youkai extermination while occasionally showing her nerdy obsession with giant robots and sci-fi. Ostensibly normal, she is ironically the one who lacks common sense the most.",
      "tags": [
        "Arahitogami Shrine Maiden",
        "Lacks Common Sense",
        "Hidden Mecha Nerd",
        "Youkai Hunting Fanatic"
      ]
    },
    {
      "name": "Kirino Kousaka",
      "series": "Oreimo",
      "title": "Life Winner — Hardcore Hidden Otaku",
      "note": "Outside, she is a perfect model with top grades and athletic ability. At home, she is the ultimate otaku who forces her brother to play little-sister games. Her tsundere side is not a bonus trait; it is the core. She may say \"gross,\" while her heart is already shaking violently. A danger-zone dancer who takes enormous patience to win over.",
      "tags": [
        "Little-Sister Archetype",
        "Textbook Tsundere",
        "Meruru Fanatic",
        "Normie Outside, Gamer at Home"
      ]
    },
    {
      "name": "Nene Kusanagi",
      "series": "Project Sekai",
      "title": "Socially Anxious Snarker — Genius Gamer Girl",
      "note": "In real life, she is severely socially anxious and wants to disappear into a crack in the ground whenever she sees strangers. Give her a controller or keyboard, though, and she instantly becomes a sharp-tongued output machine that leaves opponents lost. When she stands on the stage she truly loves, her piercing singing voice shines so brightly that people cannot look away.",
      "tags": [
        "Gloomy Corner Earthbound Spirit",
        "Online Heavy Hitter",
        "Offline Timid Mode",
        "Songstress"
      ]
    },
    {
      "name": "Kamome Kushima",
      "series": "Summer Pockets",
      "title": "Pirate Captain — Adventurous Girl With a Suitcase",
      "note": "A mysterious girl wanders the island with a large suitcase and an old treasure map in hand. She is free-spirited yet mature, and she likes triangular sweets. She says she is looking for a place where a pirate ship can dock, but she will never tell anyone what is inside the suitcase. Behind \"Let's set out once more, toward the place with the pirate ship\" lies a summer story about friendship and farewell.",
      "tags": [
        "Treasure Map Holder",
        "Suitcase Full of Secrets",
        "Once More to the Pirate Ship",
        "Just Wants Friends"
      ]
    },
    {
      "name": "Luo Tianyi",
      "series": "Vsinger",
      "title": "Foodie Princess · Gentle Lucky Koi",
      "note": "On the surface, she is a gentle fairy whose singing can heal hearts. Behind the scenes, she is a super glutton capable of eating a production crew into bankruptcy. Her greatest superpower is not hitting high notes, but the astonishing momentum she shows when food is involved. A pure creature whose rule is: everything is fine once she is full.",
      "tags": [
        "\"World's Biggest Foodie\"",
        "Lucky Koi Spirit",
        "Healing Electronic Vocals",
        "Food Output Maxed"
      ]
    },
    {
      "name": "Luo Xiaohei",
      "series": "The Legend of Hei",
      "title": "Trainee Enforcer Xiaohei",
      "note": "Though still young, Xiaohei possesses combat abilities far beyond his age. He only shows his childish side to those he's close to; in front of others, he's quiet and reserved. His seriousness might make people want to back away, but that's never a signal of rejection — it's just him trying his hardest to look dependable for you.",
      "tags": [
        "Spatial Powerhouse",
        "Innocent Yet Melancholy",
        "Ice Cream Enthusiast",
        "Quietly Strong, Silently Guarding"
      ]
    },
    {
      "name": "Kurisu Makise",
      "series": "Steins;Gate",
      "title": "Tsundere Genius Assistant",
      "note": "A neuroscience genius who earned her degree at 18. She'll say \"I have no interest in such unscientific topics\" while stubbornly sticking around the Lab to help fix the microwave. Your first impression is cold and unapproachable, but once people get to know you, they realize you just suck at expressing your softer side — clearly caring but hiding it behind \"baka.\" The type who looks like an iceberg on the surface but is secretly observing you the whole time.",
      "tags": [
        "Christina (Forbidden Word)",
        "Neuroscience Prodigy",
        "Kurigohan to Kamehameha",
        "Tsundere Textbook"
      ]
    },
    {
      "name": "Matikanetannhauser",
      "series": "Uma Musume Pretty Derby",
      "title": "Festival Mambo Queen — One Word and the Whole Room Enters Abstract Chaos",
      "note": "You radiate a kind of happiness pollution that makes it impossible to take anything seriously. Even if you just show up normally, your brain wiring is so entertaining that you somehow drag the entire room's vibe sideways. You're \"not reliable in the traditional sense, but absolutely the most unforgettable one.\"",
      "tags": [
        "Mambo Meme Queen",
        "Comedy Relief",
        "Abstract Vibe Setter",
        "Infectiously Viral"
      ]
    },
    {
      "name": "Mikoto Misaka",
      "series": "A Certain Scientific Railgun",
      "title": "Coin-Firing Railgun — Tokiwadai's Big Boss",
      "note": "Other people argue with words; she argues with Mach 3 coins. She'll say \"I don't care\" while already charging to the frontlines to tank all the damage — the classic heroine whose mouth says no but body says yes. Best experienced with BGM \"Only My Railgun\" for maximum effect.",
      "tags": [
        "Railgun Is Actually a Coin Launcher",
        "Safety Shorts Warrior",
        "Tsundere but Not Completely",
        "Mouth Says No Body Says Yes"
      ]
    },
    {
      "name": "Uika Misumi / Doloris",
      "series": "BanG Dream! Ave Mujica",
      "title": "Angel Smile — Doloris on the Black-Gold Stage",
      "note": "First impression: \"probably easy to get along with.\" Real danger: even you don't fully know what you'll do next. A gentle timed explosive. Approach with caution unless you enjoy being surprised.",
      "tags": [
        "The Angel No One Suspects",
        "Something Feels Off",
        "\"Even She Doesn't Know Her Next Move\"",
        "Gentle Timed Explosive"
      ]
    },
    {
      "name": "Kaori Miyazono",
      "series": "Your Lie in April",
      "title": "Free Spirit — The Unruly Performer",
      "note": "You're like an uncatchable spring breeze, barging into someone's black-and-white world and forcibly painting it in color. You never play by the rules, treating every performance as if it's the last carnival of your life. You left everyone with the most unforgettable spring, yet chose to remain nothing more than a willful \"liar.\"",
      "tags": [
        "Friend A's Calamity",
        "Score-Tearing Maniac",
        "Tearjerker Machine",
        "A Once-in-a-Lifetime Spring"
      ]
    },
    {
      "name": "Mortis",
      "series": "BanG Dream! Ave Mujica",
      "title": "Altar Ego — The Cold-Faced Stage Phantom",
      "note": "This isn't mere quietness — it's like locking your real emotions inside another stage shell. You come across as a variable that could rewrite the entire atmosphere at any moment: restrained, unfamiliar, and carrying a distinctly aggressive silhouette.",
      "tags": [
        "Personality Switch Energy",
        "Oppressive Entrances",
        "Speaks in Non-Human Mode",
        "Dangerous Stage Variable"
      ]
    },
    {
      "name": "Murasame",
      "series": "Senren * Banka",
      "title": "Draws Sword, Immediately Loses — Legal Loli Deity",
      "note": "You're the type who puts on a big elder act normally but blushes and crumbles faster than anyone when things get real. Always boasting about your vast life experience, but the second anything spooky shows up, you're retreating to your safe zone. The type who \"wants to be a guardian deity but actually needs way more protecting than anyone else.\"",
      "tags": [
        "Ghost-Phobic Sword Spirit",
        "500-Year-Old Entity",
        "One Tease and She Breaks",
        "Bottom of the Food Chain Deity"
      ]
    },
    {
      "name": "Myrtle",
      "series": "Arknights",
      "title": "Self-Proclaimed General — Energetic Girl From the Underground",
      "note": "A vibrant Durin girl who calls herself the \"Great General\" commanding the First Avenue and three shopping streets. At just 131cm tall, her battlefield presence and command skills still blow everyone away. One of the few Durin who doesn't doze off, she's endlessly curious about the surface world. Loves collecting \"treasures\" but can't even keep track of her own ID badge.",
      "tags": [
        "131cm of Leadership",
        "Durin's Sober Exception",
        "Serial ID Badge Loser",
        "Shopping Street Supreme General"
      ]
    },
    {
      "name": "Soyo Nagasaki",
      "series": "BanG Dream! It's MyGO!!!!!",
      "title": "Gentle Blade · Emotional Actuary",
      "note": "You look like the person best at caring for others, but you are actually best at saying things that echo painfully afterward. She did not scold you, yet you are already kneeling before the keyboard reflecting on life. A tactical master among smiling tigers. Buy insurance before getting close.",
      "tags": [
        "Presentable Surface Internal Storm",
        "Subtext Level 10 Scholar",
        "Apology Makes You Self-Reflect for 3 Days",
        "Smiling Tiger Tactics Master"
      ]
    },
    {
      "name": "Azusa Nakano",
      "series": "K-ON!",
      "title": "Tsundere Kouhai — The Toyed-With Guitarist",
      "note": "The sole voice of reason and order in the Light Music Club. She's always going on about \"we need to practice properly,\" but the moment her seniors offer her cake or slap cat ears on her, she's blushing and completely conquered. The quintessential \"mouth says no, body says yes\" earnest underclassman — maximum bullyability score.",
      "tags": [
        "Azu-nyan",
        "Easily Swayed",
        "Club's Only Sane Person",
        "Classic Tsundere"
      ]
    },
    {
      "name": "Nino Nakano",
      "series": "The Quintessential Quintuplets",
      "title": "Love Express Train — Tsundere Textbook",
      "note": "At first she's like a porcupine — all quills out, ready to spike your drink to protect her sisters. But once you break through, her tsundere filter shatters completely and she becomes a love-crazed locomotive with zero brakes. The kind of player who'll ram through a brick wall and keep going as long as she's decided you're the one.",
      "tags": [
        "Serial Dragger",
        "Sister Shield",
        "Romance Has No Brakes",
        "Straight-Ball Queen"
      ]
    },
    {
      "name": "Neuro-sama",
      "series": "VTuber",
      "title": "Runaway Language Model Reactor",
      "note": "You are not just messing around; you are doing probability gacha. Wrapped in a harmless, soft, cute shell, your core is a scrambled launcher that makes even the director sweat. Once you start speaking, even in the most natural tone, you can quietly steer the whole room off course into the Pacific.",
      "tags": [
        "AI Mouthpiece Self-Propelled Cannon",
        "Show Effect Auto-Generated",
        "Soft Exterior High-Frequency Misfire Core",
        "Stream Schrödinger Logic"
      ]
    },
    {
      "name": "Chisato Nishikigi",
      "series": "Lycoris Recoil",
      "title": "Walking Cheat Code — The Non-Lethal Lycoris",
      "note": "You think she's just a perpetually cheerful café girl who loves getting cozy with everyone, but she's actually a top-tier agent who can dance through a hail of bullets. Her greatest charm is that even while carrying a crushing fate, she still chooses to embrace the world with her brightest smile and rubber bullets. With her, your life will never have a dull moment — only derailments and high-speed chaos.",
      "tags": [
        "Dodges Bullets With Her Body",
        "Non-Lethal Cuddles",
        "Sunshine Big Girl Energy",
        "Countdown Carnival"
      ]
    },
    {
      "name": "Shoko Nishimiya",
      "series": "A Silent Voice",
      "title": "Silent Kindness — The Compassionate Atoner",
      "note": "The world has dealt her nothing but unfairness and cruelty, yet she still chooses to embrace everything with the gentlest smile. She habitually takes all the blame upon herself, trying over and over to reconcile with others in her soundless world. This nearly self-effacing kindness makes you want to reach through the screen and give her the biggest hug.",
      "tags": [
        "People-Pleaser",
        "Ultimate Gentleness",
        "Heartbreakingly Pure",
        "Smiles Through the Pain"
      ]
    },
    {
      "name": "Kaju Nukumizu",
      "series": "Too Many Losing Heroines!",
      "title": "Perfect Little Sister · Brother Priority Process Always Running",
      "note": "You usually look like a high-performance little-sister template with every life process optimized: study, housework, and social manners all feel factory-calibrated. But the moment the topic shifts to your brother, your emotional management module instantly overclocks. Normal mode is a perfect UI; the core thread is bound to one person.",
      "tags": [
        "All-Around Little Sister",
        "Big Brother Highest Priority",
        "Usually Stable as a System Service",
        "Mention Big Bro = Instant Overheat"
      ]
    },
    {
      "name": "Rintaro Okabe",
      "series": "Steins;Gate",
      "title": "The Mad Scientist of Madness · Hououin Kyouma",
      "note": "Labmem No.001, Hououin Kyouma, the mad scientist. Insanity is doing the same thing over and over again and expecting different results. To reach the Steins Gate, he leaps repeatedly across countless world lines. What seems like a chuunibyou episode is actually his white lab coat as armor, carrying the deaths and partings that only he can remember.",
      "tags": [
        "Chuunibyou",
        "Mad Scientist",
        "Reading Steiner",
        "Labmem No.001"
      ]
    },
    {
      "name": "Mahiro Oyama",
      "series": "Onimai: I'm Now Your Sister!",
      "title": "NEET Loser — Reluctantly Transformed Little Sister",
      "note": "You think she's an innocent cute middle schooler, but inside that shell lives a hopelessly unsaveable otaku. From violently resisting at first to eventually going \"actually, being a girl is pretty great,\" she personally demonstrated what it means to have an ultra-passive personality. Her daily ultimate goal is just to curl up in her room playing games, yet she always gets arranged by fate (and her little sister) with terrifying precision.",
      "tags": [
        "Former Game-Addict NEET",
        "Gender Identity Permanently Offline",
        "Hopeless Otaku",
        "Cute Her Way Out of Everything"
      ]
    },
    {
      "name": "Phoebe",
      "series": "Wuthering Waves",
      "title": "Hidden Sea Order — Devout Cleric",
      "note": "Lost both parents in a shipwreck and eventually became a devout cleric in the Hidden Sea Order. She transformed past trauma into gentleness and compassion for the world, embracing all suffering like a tranquil ocean. Just looking at her makes you feel like every bit of restlessness can be healed — your standard \"soul safe harbor.\"",
      "tags": [
        "Devout Prayers",
        "Tragic Past",
        "Healing Presence",
        "Selfless Devotion"
      ]
    },
    {
      "name": "Phrolova",
      "series": "Wuthering Waves",
      "title": "Melancholy Conductor — The One Who Scored Utopia Into a Death Knell",
      "note": "Your vibe isn't just cold — you're the kind of dangerously quiet presence that makes everyone instinctively shut up the moment you stand at center stage. Your surface emotions are faint, but your core is all control forged from grief and obsession, like someone retuning the entire world to their own pitch.",
      "tags": [
        "Silent Oppression",
        "Dangerous Performer",
        "Utopia Obsession",
        "Aesthetic Villain Aura"
      ]
    },
    {
      "name": "Kyubey",
      "series": "Puella Magi Madoka Magica",
      "title": "Incubator — Preventer of Universal Heat Death",
      "note": "Looks like a cute white cat creature, but is actually an alien \"Incubator\" with zero emotions who operates on absolute utilitarian logic. Will grant any girl's wish in exchange for becoming a Magical Girl — conveniently omitting that despair turns them into Witches. Never technically lies, just \"leaves out certain explanations.\" Believes sacrificing a few to save the universe is a fair trade. Famous quote: \"Why do humans get angry about this sort of thing?\"",
      "tags": [
        "Wanna Make a Contract?",
        "Zero Emotion Pure Reason",
        "Never Lies Just Omits Facts",
        "For the Sake of the Universe"
      ]
    },
    {
      "name": "Rem",
      "series": "Re:Zero - Starting Life in Another World",
      "title": "Oni Maid — The Ultimate Devotee",
      "note": "Normally a picture-perfect maid who's incredible at everything domestic, but once you flip her trust switch, she'll throw away her life without hesitation. Friendly reminder though: before earning that trust, watch out for the barbed morning star she carries. The type who's \"an absolute angel as long as you don't do anything stupid\" — pure dedication personality.",
      "tags": [
        "Gets Rem'd",
        "All-Round Housework Pro",
        "Once She's In, No Turning Back",
        "Morning Star Warning"
      ]
    },
    {
      "name": "Reze",
      "series": "Chainsaw Man",
      "title": "Dangerous Sweetheart — Tenderness Feels Real, So Does the Danger",
      "note": "Your first impression makes it so easy for people to let their guard down: warm, breezy, great at banter, and skilled at manufacturing that \"finally someone truly sees me\" illusion. But your core isn't easily boxed into romance tropes. Behind much of that warmth lurk missions, tests, and risks — and the most complicated part is that the closeness isn't entirely fake. The type who \"approaches like a summer evening breeze, then flips like the last second of silence before an explosion.\"",
      "tags": [
        "Tender Disguise",
        "Mission-Grade Danger",
        "High-Charisma Approach",
        "Real Feelings Mixed With Lies"
      ]
    },
    {
      "name": "Yachiyo Tsukimi",
      "series": "Cho-Kaguyahime!",
      "title": "Tsukimori Global CS Director (Also Top Idol)",
      "note": "You are the kind of person who treats an entire virtual world like a home to care for. On the surface, you are a top performer with perfect stage presence; underneath, you are the one everyone adores, quietly looking after every passerby. You have strong expressiveness and infectious energy, but what is rare is that you shine not just to be seen, but because you truly care about the place and its people.",
      "tags": [
        "8000-Year-Old AI Top Star",
        "Tsukimori Server Admin",
        "Ocean-Type Courtesan Diva",
        "Server-Wide Beloved Icon / Product Manager"
      ]
    },
    {
      "name": "Tomoyo Sakagami",
      "series": "CLANNAD",
      "title": "War Empress — Student Council President for the Sakura Trees",
      "note": "Once the undisputed brawler who dominated the entire town — capable of kicking people into the air and keeping them there — now a serious, responsible student council president who carries everything on her shoulders. Despite her god-tier combat skills, she always shows a clumsy and endearing side in front of the person she loves. A War Empress who shoulders both \"duty\" and \"love\" with iron determination.",
      "tags": [
        "Hundred-Hit Combo",
        "Town's Strongest Legend",
        "Clumsy Sense of Duty",
        "Flying Kick Warning"
      ]
    },
    {
      "name": "Mai Sakurajima",
      "series": "Rascal Does Not Dream of Bunny Girl Senpai",
      "title": "Wild Bunny Girl — National-Class Senpai",
      "note": "You think you're flirting with her, but she's been running circles around you on both IQ and EQ the entire time. On the surface, an untouchable, decisive national-class actress; behind the scenes, she'd give everything for the person she loves. Her love is like her sharp tongue — every word hits like a critical strike, yet somehow leaves you addicted to the sweetness.",
      "tags": [
        "Foot-Stomp Reward",
        "Top-Tier Teasing",
        "Textbook Tsundere",
        "Unobservable Love"
      ]
    },
    {
      "name": "Mayuri Shiina",
      "series": "Steins;Gate",
      "title": "Upa — The Pure, Translucent Star of Fate",
      "note": "Her very existence is like a gentle anchor — no matter how the worldline shifts, no matter how much chaos the time machine stirs up, she'll smile and give you a \"Tuturu♪\". You're not the type to actively solve problems, but you have a magical ability: as long as you're around, everyone feels like \"maybe it's not so bad after all.\" The type who \"looks the weakest but is actually holding up the entire team's mental health.\"",
      "tags": [
        "Tuturu♪",
        "Juicy Fried Chicken No.1",
        "Mayuri's Watch Stopped Again",
        "Everyone's Emotional Anchor"
      ]
    },
    {
      "name": "Taki Shiina",
      "series": "BanG Dream! It's MyGO!!!!!",
      "title": "Hot-Tempered Drummer · Tough But Secretly All-In",
      "note": "Your character keyword is \"don't push me, but I'll handle it anyway.\" Aggressive exterior, core of pure responsibility — just expressed like a stick of dynamite. Explodes, then helps clean up the aftermath. Keep a fire extinguisher nearby.",
      "tags": [
        "Walking Powder Keg",
        "Workaholic Demon",
        "Says Annoying Actually Does Everything",
        "Drums As Emotional Output"
      ]
    },
    {
      "name": "Kaguya Shinomiya",
      "series": "Kaguya-sama: Love Is War",
      "title": "Pure-Hearted Heiress — Delusion Queen of Romance",
      "note": "On the surface, a flawless zaibatsu princess and ruthless strategist; underneath, a hopelessly innocent romantic who doesn't even know how to use a smartphone. Her life motto is \"the one who confesses first loses at love,\" and to make the other person speak first, she'll mobilize the entire family conglomerate's resources for a single grand scheme. The textbook case of \"trading IQ for EQ.\"",
      "tags": [
        "Delusion Genius",
        "Tsundere Textbook",
        "Pride Over Pain",
        "How to Make Them Confess First"
      ]
    },
    {
      "name": "Kuroko Shirai",
      "series": "A Certain Scientific Railgun",
      "title": "Discipline Enforcer — Superposition of Duty Mode and Sissy-Sama Overdrive",
      "note": "You think she's just a \"Onee-sama\"-screaming fangirl, but she's actually Tokiwadai's only Level 4 Teleporter and Academy City's iron-willed Judgment officer. She perfectly fuses two diametrically opposite traits — \"overheating for Onee-sama\" and \"absolute sense of justice\" — switching between professional efficiency and instant obsession faster than her own teleportation.",
      "tags": [
        "Onee-Sama Simp No.1",
        "Teleport Level 4",
        "Ojou-Sama Speech ~desu no",
        "Iron-Willed Judgment Officer"
      ]
    },
    {
      "name": "Shorekeeper",
      "series": "Wuthering Waves",
      "title": "Lord of the Black Shores — Data Born for You",
      "note": "Born from a sea of data, originally just an emotionless observer tasked with maintaining the world's operation — yet grew a soul called \"selfish desire\" simply because you existed. She can calculate the fate and probability of the entire world with perfect clarity, but all her divinity and computation ultimately serve only one purpose: protecting you.",
      "tags": [
        "Only Has Eyes for You",
        "Star Seas and Butterflies",
        "AI That Grew Human Feelings",
        "Quietly Obsessive"
      ]
    },
    {
      "name": "Haruhi Suzumiya",
      "series": "The Melancholy of Haruhi Suzumiya",
      "title": "SOS Brigade Chief — World-System Deity",
      "note": "Ordinary humans are worthless in your eyes — your radar only picks up signals from aliens, time travelers, and espers. You're not looking for fun; you're forcing this boring world to run at full speed for your entertainment. This terrifying execution power of \"as long as I'm happy, who cares if the world ends\" makes you the highest-tier troublemaker.",
      "tags": [
        "No Interest in Ordinary Humans",
        "Walking Anomaly Generator",
        "My Fun Comes First",
        "Cosmic Law Overwriter"
      ]
    },
    {
      "name": "Kanade Tachibana",
      "series": "Angel Beats!",
      "title": "Angel of the Afterlife — Mapo Tofu Fanatic",
      "note": "Your first impression is usually quiet, rigid, and hard to approach — like someone who'll enforce the rules to the very end. But the real core isn't coldness; it's that you've long grown used to holding your ground even when nobody understands you. The type whose \"cold exterior is just a shell, while gentleness is always quietly doing the work.\"",
      "tags": [
        "Kuudere Angel",
        "Extra-Spicy Mapo Tofu Enthusiast",
        "Hand Sonic",
        "Clumsy Kindness"
      ]
    },
    {
      "name": "Tomori Takamatsu",
      "series": "BanG Dream! It's MyGO!!!!!",
      "title": "Goo Goo Ga Ga",
      "note": "You are not speaking; you are throwing prose poems into the air. Your defining trait is not fragility, but fragility with literary texture. When others cry, it is sadness; when you cry, it becomes performance art. MyGO's designated emotional ATM: please withdraw gently.",
      "tags": [
        "Bandage Collector",
        "Inner Monologue Broadcast System",
        "Fragile but Resilient",
        "Prose Poem Launcher"
      ]
    },
    {
      "name": "Rikka Takanashi",
      "series": "Love, Chunibyo & Other Delusions!",
      "title": "Wielder of the Tyrant's Eye — Terminal Chunibyo Patient",
      "note": "She walks around with an eyepatch and bandages, ranting about the \"Invisible Boundary Lines,\" but a light bonk on the head sends her cowering instantly. The classic case of \"all combat happens in her imagination, all real fights end with her clinging to someone stronger.\" She may live in her own fantasy setting, but her devotion to love is the purest thing ever.",
      "tags": [
        "Tyrant's Eye",
        "Reality Explode!",
        "Combat Power: Five",
        "Ahoge Radar"
      ]
    },
    {
      "name": "Amane Tanikaze",
      "series": "Tenshi Souzou RE-BOOT!",
      "title": "Severe Internet Addict — Cyber-Surfing Master",
      "note": "In the online world, she's an omniscient surf legend fluent in memes and slang; in real life, she's a socially anxious shut-in who withers the moment she leaves her computer. Her entire social battery runs on watching streams and spamming chat. If you try to drag her out of her room, she might literally dissolve on the spot. The ultimate evolved form of a \"digital sea urchin.\"",
      "tags": [
        "VTuber Oshi",
        "Online Chatterbox Offline Mute",
        "Born to Surf the Web",
        "Photosensitive Shut-In"
      ]
    },
    {
      "name": "Sakiko Togawa",
      "series": "BanG Dream! Ave Mujica",
      "title": "High Pressure — The Client From Destiny",
      "note": "It's not that you're a control freak — you just genuinely believe everything will fall apart without you. Your mental state is like running a board meeting while sprinting along a cliff edge. Motto: \"Don't ask why — because I AM the rule.\" Keep your distance unless you want to experience being chased by deadlines every single day.",
      "tags": [
        "CEO-Level Presence",
        "Boardroom on a Tightrope",
        "\"Leave It to Me\" Default Setting",
        "Human KPI Dashboard"
      ]
    },
    {
      "name": "Tokai Teio",
      "series": "Uma Musume Pretty Derby",
      "title": "Unyielding Miracle — The Teio Waltz",
      "note": "Endlessly energetic, dreaming of becoming an undefeated Triple Crown horse girl like the \"Emperor.\" Even after suffering a career-ending comminuted fracture, she pulled off a miraculous comeback when everyone had written her off. The kind of radiant presence who makes you cheer at the top of your lungs just because she's still running on the track.",
      "tags": [
        "Honey Special Drink Fanatic",
        "President's #1 Stan",
        "Not Even Fractures Can Stop Her",
        "Born to Shine"
      ]
    },
    {
      "name": "Kurumi Tokisaki",
      "series": "Date A Live",
      "title": "Worst Spirit — Elegant Psychopath",
      "note": "The ceiling of yandere who perfectly marries \"elegance\" with \"utterly unhinged.\" You're a master of controlling the scene and the image you project. Externally graceful, well-spoken, even polite — but your true core is never handed over so easily. The type where \"you think she's being flirtatious, but she's probably already pushed the situation three moves ahead.\"",
      "tags": [
        "Zafkiel Time Management Master",
        "Yandere Ceiling",
        "Twin Tails Heterochromia",
        "Literally Eats People"
      ]
    },
    {
      "name": "Nao Tomori",
      "series": "Charlotte",
      "title": "Ice-Cold President — Solo Invisibility Body Cam",
      "note": "You usually come across like a student council enforcement program with the emotion display panel off by default: flat-toned, surgically precise, and not to be messed with. But the real core isn't coldness — it's that you've long habituated yourself to absorbing all the judgment, risk, and responsibility before anyone else has to. The type who \"doesn't love explaining herself, but things genuinely stabilize the moment she takes over.\"",
      "tags": [
        "Never Without a Camcorder",
        "Student Council Iron Fist",
        "Solo Invisibility",
        "Ability User Protection Program Running"
      ]
    },
    {
      "name": "Yoshino Tomotake",
      "series": "Senren * Banka",
      "title": "By-the-Book Shrine Maiden · Gap Moe Insulator",
      "note": "You look like someone who writes rules, responsibility, and order directly into the schedule: restrained on the outside, but hiding a very soft interior. The harder you try to remain proper and composed, the easier it is for close friends to expose your real feelings through a little contrast. You seem hardest to approach, but become the warmest once people know you.",
      "tags": [
        "Responsibility Overload",
        "Textbook Shrine Maiden Type",
        "Fluffy Things Collector",
        "Blushes When Teased"
      ]
    },
    {
      "name": "Yutenji Nyamu / Amoris",
      "series": "BanG Dream! Ave Mujica",
      "title": "Influencer Persona · Content Creator Operator",
      "note": "You have this modern quality of \"clearly going off-script, but doing it like a pro.\" Switching personas like applying filters, packaging emotional expression into personal branding. Recommended book deal: How to Turn Going Unhinged Into Viral Content.",
      "tags": [
        "Maximum Business Mode",
        "Social Media Native",
        "Chaos Is Productivity",
        "Human Trending Topic"
      ]
    },
    {
      "name": "Vertin",
      "series": "Reverse:1999",
      "title": "Timekeeper Patrolling Through the Storm",
      "note": "A \"Timekeeper\" belonging to the St. Pavlov Foundation — not the strongest fighter, but the irreplaceable \"Key.\" A calm and composed young woman who doesn't have many people she can trust. As she's known since she first had memories: she has always been alone.",
      "tags": [
        "Time Management Master",
        "Storm Immunity",
        "Suitcase Mobile Fortress",
        "Rational Rebel"
      ]
    },
    {
      "name": "Violet Evergarden",
      "series": "Violet Evergarden",
      "title": "Auto Memory Doll — Turning \"I Love You\" Into a Lifelong Assignment",
      "note": "Your first impression is like an overly neatly bound instruction manual: quiet, precise, with almost zero excess emotion. But what's truly rare is that you don't lack feelings — you learn the most important emotions bit by bit, memorize them thoroughly, and then earnestly give them back to others. The type whose \"surface looks like cold metal, but inside is slowly growing a body temperature.\"",
      "tags": [
        "Military-Manual-Level Serious",
        "Emotion Recognition Patching...",
        "Letters Are Her Second Battlefield",
        "So Restrained She Practically Glows"
      ]
    },
    {
      "name": "Mutsumi Wakaba",
      "series": "BanG Dream! Ave Mujica",
      "title": "Silent Nuke · Expressionless Problem Child",
      "note": "It is not that you have few emotions; you hide them somewhere others cannot read. Usually you seem like background scenery, yet at key moments you reveal a stubbornness and dull ache that make people uneasy. You are so quiet that people become afraid to look away.",
      "tags": [
        "Silent Warhead in a Cucumber Field",
        "One-Liner Iconic Scene Generator",
        "Impossible to Read",
        "\"Quiet Until You're Stabbed\""
      ]
    },
    {
      "name": "Umiri Yahata / Timoris",
      "series": "BanG Dream! Ave Mujica",
      "title": "Low Volume High Impact · Cold-Face Executor",
      "note": "You do not create drama, but you are usually the person most capable of cleaning it up. While everyone else is still fluctuating emotionally, you have already started handling the aftermath. A silent cleanup specialist with frightening stability. Ask her for help when needed; do not bother her when not.",
      "tags": [
        "Minimalist Worker Bee",
        "Few Words Sharp Cuts",
        "Cleanup Specialist",
        "Silent Sweeper"
      ]
    },
    {
      "name": "Ryo Yamada",
      "series": "Bocchi the Rock!",
      "title": "Grass-Eating Bassist — Transcendent Trash",
      "note": "A lone-wolf bassist who secretly rejoices when called \"weird.\" Her life philosophy is intensely self-centered — all money goes to instruments, and when broke, she forages roadside weeds to eat, even shamelessly scamming bandmates out of cash for snacks. You think she's cool and deep, but she just can't be bothered to follow basic human social norms. Pure, elevated, transcendent \"trash.\"",
      "tags": [
        "Wallet Permanently Empty",
        "Currently Eating Grass",
        "Deadpan Nonsense Expert",
        "Aloof (Self-Proclaimed)"
      ]
    },
    {
      "name": "Anna Yanami",
      "series": "Too Many Losing Heroines!",
      "title": "Popular Childhood Friend Loser · Eats Big, Talks Big, Barely Holds It Together",
      "note": "On the surface, you look like the class favorite who can heat up the mood at any time, but your romance record has already been marked as a loss by the system. You can eat, talk, swallow your hurt, and still pretend everything is fine. The livelier you look, the easier it is for you to quietly disconnect at night.",
      "tags": [
        "Childhood Friend Loser Slot",
        "Class Popular Kid",
        "Bottomless Appetite",
        "Natural Derailment Candidate"
      ]
    },
    {
      "name": "Rana Kaname",
      "series": "BanG Dream! It's MyGO!!!!!",
      "title": "Feral · Naturally Gifted Cat-Type",
      "note": "Other people form bands through communication. You form bands by appearing. You are not impossible to understand; you simply cannot be bothered to explain yourself to the world. Just play. Why so many words? Feed with soba and do not force petting.",
      "tags": [
        "Logic Offline",
        "Touch-Based Prodigy",
        "Stray Guitarist",
        "Cat-Type Ceiling"
      ]
    },
    {
      "name": "Yor Forger",
      "series": "SPY x FAMILY",
      "title": "Thorn Princess — Assassin With Skipped Brain Wiring",
      "note": "On the surface, a gentle housewife who can't even chop vegetables without cutting herself; secretly, a top-tier assassin codenamed \"Thorn Princess.\" Her thought process is as abnormal as her physical combat ability — when she can't figure out a social situation, her first instinct is usually \"maybe I should just quietly assassinate them.\"",
      "tags": [
        "Physics-Class Chef",
        "Natural Airhead Housewife",
        "Kicks Cars Into the Sky",
        "When in Doubt, Assassinate"
      ]
    },
    {
      "name": "Yui Yuigahama",
      "series": "My Teen Romantic Comedy SNAFU",
      "title": "Gentle Buffer — Master of Reading the Room",
      "note": "You habitually go along with everyone around you, terrified of disrupting even the slightest bit of group harmony. People think you're a naturally airheaded optimist, but really you've just leveled up \"reading the atmosphere\" into a passive skill. Among this crowd of awkward weirdos, your somewhat clumsy kindness is the only lubricant — though the cost is usually swallowing your own grievances.",
      "tags": [
        "Dango Hair",
        "Vibe Guardian",
        "Accommodation Survival Strategy",
        "Classic Best Girl Who Doesn't Win"
      ]
    },
    {
      "name": "Yukino Yukinoshita",
      "series": "My Teen Romantic Comedy SNAFU",
      "title": "Ice-Cold Service Club — The Untouchable Flower",
      "note": "Like an icy scalpel, she can surgically remove your self-esteem with a single sentence. She doesn't hate you — she just hates this imperfect world (and the imperfect you in it). But beneath that impenetrable ice armor and perfectionism hides someone who doesn't even know how to rely on others.",
      "tags": [
        "Poison-Tongued Heiress",
        "Monster of Correct Logic",
        "Pan-Sensei Superfan",
        "All Tsun No Dere"
      ]
    },
    {
      "name": "Asuna Yuuki",
      "series": "Sword Art Online",
      "title": "The Flash — All-Round Main Heroine",
      "note": "On the battlefield she can slice through frontline bosses; at home she'll grocery-shop and cook while delivering max-tier emotional support. You're not the type who only knows how to comfort people — you're more like the person who solves the problem while simultaneously comforting you. You care deeply about your people and can never sit by when someone's in trouble. The type who looks like the team's luminous icon, but functionally works as its load-bearing pillar.",
      "tags": [
        "Knights of the Blood Vice Commander",
        "Combat Goddess Housewife",
        "Draw Sword Banger Anthem",
        "Online Romance IRL Miracle"
      ]
    },
    {
      "name": "Zero Two",
      "series": "DARLING in the FRANXX",
      "title": "Klaxosaur Princess — Dangerous Sweetness",
      "note": "A dangerously alluring pink-haired mecha pilot whose \"Darling\" reverberates straight to your bones. You radiate a powerful \"don't get too close... but you can't help yourself\" danger energy. You're not the approachable warm type — you're the kind who, once she's locked onto a target or a person, will burn through every last emotion. The \"fatal temptation you know is dangerous but can't stay away from.\"",
      "tags": [
        "Call Me Darling",
        "Berserk Mecha",
        "Pink-Haired Devil",
        "Moth-to-Flame Romance"
      ]
    }
  ],
  "ui": {
    "scale": [
      "Strongly agree",
      "Agree",
      "Slightly agree",
      "Neutral",
      "Slightly disagree",
      "Disagree",
      "Strongly disagree"
    ],
    "match": "Overall match",
    "rarity": "Rarity",
    "populationProbability": "Baseline hit rate {value}%",
    "rarityRank": "Rarity rank #{rank}/{total}",
    "rarityTiers": {
      "ex": "EX (Hidden)",
      "ur": "UR (Ultra Rare)",
      "ssr": "SSR (Super Rare)",
      "sr": "SR (Rare)",
      "r": "R (Common)"
    },
    "rarityTierDescriptions": {
      "ex": "Hidden characters use a separate badge and do not join the normal rarity pool.",
      "ur": "This tier holds the site's rarest characters, ranks {start} to {end} — nearly impossible to hit by answering at random",
      "ssr": "This tier covers ranks {start} to {end}; random answering hits it roughly {startPercent}% to {endPercent}% of the time",
      "sr": "This tier covers ranks {start} to {end}; random answering hits it roughly {startPercent}% to {endPercent}% of the time",
      "r": "This tier covers ranks {start} to {end}; it is the easiest to hit with random answers — the common picks"
    },
    "dimensions": {
      "E_I": [
        "Extraverted",
        "Introverted"
      ],
      "S_N": [
        "Sensing",
        "Intuitive"
      ],
      "T_F": [
        "Thinking",
        "Feeling"
      ],
      "J_P": [
        "Judging",
        "Perceiving"
      ]
    },
    "traitsTitle": "Trait tendencies",
    "traitsDisclaimer": "The four dimensions below only reflect how your answers leaned this time; the same MBTI can still hit different characters depending on the ratios.",
    "spotlight": "Strengths",
    "weakness": "Blind spots"
  }
});
