/**
 * Culture Health Index — the one editable configuration.
 *
 * DRAFT: points, healthy flags, employer wordings, archetypes 1–10 (except
 * The Debate Stage) and all pillar copy are placeholders written by the build
 * team until Victor supplies the real content. Edit here; no code changes
 * needed. Bump `version` whenever anything changes so past results keep the
 * version they were scored with.
 */
import type { AssessmentConfig } from "@/lib/config/types";

export const assessment: AssessmentConfig = {
  version: "2026-12-14.draft-1",
  draft: true,

  roleIntro: {
    employee:
      "Answer as things really are for you day to day, not how they should be. There are no right answers.",
    employer:
      "Answer as things really are across your team, not how you would like them to be. Think about what you have seen, not what you intend.",
  },

  pillars: [
    {
      id: "trust",
      name: "Interpersonal trust",
      measures: {
        employee:
          "How safe, supported and confident do you feel with and around your colleagues, without looking over your shoulder?",
        employer:
          "How safe, supported and confident do your people feel with and around each other, without looking over their shoulders?",
      },
    },
    {
      id: "clarity",
      name: "Team-wide clarity",
      measures: {
        employee:
          "How clearly do you understand what matters, where {company} is going and how you contribute to achieving that?",
        employer:
          "How clearly do your people understand what matters, where {company} is going and how they contribute to achieving that?",
      },
    },
    {
      id: "voice",
      name: "Individual voice",
      measures: {
        employee:
          "How confident do you feel speaking up and disagreeing with popular consensus, especially when it involves senior team members?",
        employer:
          "How confident are your people speaking up and disagreeing with popular consensus, especially with senior team members?",
      },
    },
    {
      id: "commitment",
      name: "Collective commitment",
      measures: {
        employee:
          "How much ownership do you take of {company}'s goals, within and beyond your scope of work?",
        employer:
          "How much ownership do your people take of {company}'s goals, within and beyond their scope of work?",
      },
    },
  ],

  questions: [
    // ── Interpersonal trust ────────────────────────────────────────────────
    {
      id: "T1",
      pillar: "trust",
      prompt: {
        employee:
          "When you realise you've made a mistake that hasn't been noticed yet, what is your most likely next move?",
        employer:
          "When someone on your team realises they've made a mistake that hasn't been noticed yet, what do they most likely do?",
      },
      options: [
        {
          id: "T1a",
          points: 4,
          healthy: true,
          text: {
            employee: "I mention it to my immediate manager during our next 1-on-1 to get their advice.",
            employer: "They raise it with their manager at the next 1-on-1 to get advice.",
          },
        },
        {
          id: "T1b",
          points: 1,
          healthy: false,
          text: {
            employee: "I fix it quietly and hope no one notices, to avoid attention on my performance.",
            employer: "They fix it quietly and hope no one notices, to avoid attention on their performance.",
          },
        },
        {
          id: "T1c",
          points: 5,
          healthy: true,
          text: {
            employee: "I post it in the relevant team channel immediately so others don't repeat the error.",
            employer: "They post it in the team channel straight away so others don't repeat it.",
          },
        },
        {
          id: "T1d",
          points: 2,
          healthy: false,
          text: {
            employee: "I wait to see if it causes a problem; if it doesn't, I let it go to keep the project moving.",
            employer: "They wait to see if it causes a problem; if it doesn't, it never comes up.",
          },
        },
      ],
    },
    {
      id: "T2",
      pillar: "trust",
      prompt: {
        employee:
          "Do you feel the leadership team's decisions actually reflect a concern for your long-term best interest?",
        employer:
          "Do your people feel the leadership team's decisions reflect a concern for their long-term best interest?",
      },
      options: [
        {
          id: "T2a",
          points: 4,
          healthy: true,
          text: {
            employee:
              "I feel protected here; the leadership ensures a steady, respectful environment where I can do my job without unnecessary stress.",
            employer:
              "They feel protected; leadership keeps a steady, respectful environment where they can work without unnecessary stress.",
          },
        },
        {
          id: "T2b",
          points: 1,
          healthy: false,
          text: {
            employee:
              "Decisions feel mostly driven by what the company needs right now, regardless of the impact on us.",
            employer:
              "Decisions are mostly driven by what the company needs right now, whatever the impact on them.",
          },
        },
        {
          id: "T2c",
          points: 5,
          healthy: true,
          text: {
            employee:
              "I feel they are \"investors\" in me; they actively seek out opportunities for my growth, even if it means I eventually outgrow my current role.",
            employer:
              "We act as \"investors\" in them; we actively seek out growth for people, even if they eventually outgrow their role.",
          },
        },
        {
          id: "T2d",
          points: 3,
          healthy: false,
          text: {
            employee:
              "I think they care, but the \"business\" usually wins out over the \"individual\" when things get tough.",
            employer:
              "We care, but the \"business\" usually wins over the \"individual\" when things get tough.",
          },
        },
      ],
    },
    {
      id: "T3",
      pillar: "trust",
      prompt: {
        employee: "How would you describe the level of sincerity in day-to-day interactions here?",
        employer: "How would you describe the level of sincerity in day-to-day interactions across your team?",
      },
      options: [
        {
          id: "T3a",
          points: 2,
          healthy: false,
          text: {
            employee: "It's polite and pleasant; we keep things light and avoid deep or difficult personal topics.",
            employer: "Polite and pleasant; people keep things light and avoid deep or difficult topics.",
          },
        },
        {
          id: "T3b",
          points: 5,
          healthy: true,
          text: {
            employee: "It's genuine. I feel I can be exactly who I am without having to \"perform\" a work persona.",
            employer: "Genuine. People are themselves without having to \"perform\" a work persona.",
          },
        },
        {
          id: "T3c",
          points: 1,
          healthy: false,
          text: {
            employee: "It's strategic; people are careful about what they share and who they share it with.",
            employer: "Strategic; people are careful about what they share and who they share it with.",
          },
        },
        {
          id: "T3d",
          points: 4,
          healthy: true,
          text: {
            employee: "We show intentional care for each other's well-being.",
            employer: "People show intentional care for each other's well-being.",
          },
        },
      ],
    },

    // ── Team-wide clarity ──────────────────────────────────────────────────
    {
      id: "C1",
      pillar: "clarity",
      prompt: {
        employee:
          "If you had to explain the company's #1 priority this quarter to a stranger, how confident would you feel?",
        employer:
          "If you asked anyone on your team to explain the company's #1 priority this quarter to a stranger, how well would they do?",
      },
      options: [
        {
          id: "C1a",
          points: 5,
          healthy: true,
          text: {
            employee: "Extremely. It's a constant topic of conversation and I know exactly how I contribute to it.",
            employer: "Very well. It's a constant topic and they know exactly how they contribute to it.",
          },
        },
        {
          id: "C1b",
          points: 3,
          healthy: false,
          text: {
            employee:
              "Fairly confident. I know my own targets, even if I'm not 100% sure how they fit into the \"big picture.\"",
            employer:
              "Fairly well. They know their own targets, but not how those fit the \"big picture.\"",
          },
        },
        {
          id: "C1c",
          points: 1,
          healthy: false,
          text: {
            employee:
              "Not very. Priorities seem to change depending on what is most urgent or \"on fire\" that day.",
            employer:
              "Not well. Priorities shift depending on what is most urgent or \"on fire\" that day.",
          },
        },
        {
          id: "C1d",
          points: 4,
          healthy: true,
          text: {
            employee: "Confident. We receive regular updates that keep us informed on the company's direction.",
            employer: "Well. We share regular updates that keep them informed on the company's direction.",
          },
        },
      ],
    },
    {
      id: "C2",
      pillar: "clarity",
      prompt: {
        employee: "How do you know if you've had a \"successful\" week at work?",
        employer: "How do your people know if they've had a \"successful\" week at work?",
      },
      options: [
        {
          id: "C2a",
          points: 2,
          healthy: false,
          text: {
            employee:
              "I feel successful if I've managed to clear my primary tasks and haven't received any corrective feedback or complaints from leadership.",
            employer:
              "They've cleared their main tasks and haven't had any corrective feedback or complaints from leadership.",
          },
        },
        {
          id: "C2b",
          points: 1,
          healthy: false,
          text: {
            employee:
              "It's difficult to tell; I often feel like I am reacting to whatever is most urgent or on fire that week, making it hard to track real progress.",
            employer:
              "It's hard for them to tell; most weeks are spent reacting to whatever is on fire, so real progress is hard to track.",
          },
        },
        {
          id: "C2c",
          points: 5,
          healthy: true,
          text: {
            employee:
              "I feel successful because I can see exactly how my individual output this week directly moved the needle on our top organisational objectives.",
            employer:
              "They can see exactly how their output that week moved the needle on our top objectives.",
          },
        },
        {
          id: "C2d",
          points: 4,
          healthy: true,
          text: {
            employee:
              "Success is clear-cut for me; it means I have met the specific KPIs and performance metrics that were established for my role this month.",
            employer:
              "It's clear-cut; they've met the specific KPIs and metrics set for their role.",
          },
        },
      ],
    },
    {
      id: "C3",
      pillar: "clarity",
      prompt: {
        employee: "How are the company's \"Core Values\" actually experienced in the office?",
        employer: "How are the company's \"Core Values\" actually experienced day to day?",
      },
      options: [
        {
          id: "C3a",
          points: 2,
          healthy: false,
          text: {
            employee: "They are visible (on the wall or website) and serve as a nice reminder of our standards.",
            employer: "They are visible (on the wall or website) and serve as a nice reminder of our standards.",
          },
        },
        {
          id: "C3b",
          points: 1,
          healthy: false,
          text: {
            employee:
              "They feel like corporate jargon; there's often a gap between the values and how people actually behave.",
            employer:
              "Honestly, they feel like jargon; there's a gap between the values and how people actually behave.",
          },
        },
        {
          id: "C3c",
          points: 3,
          healthy: false,
          text: {
            employee: "They are used by managers to guide our performance reviews and general behaviour.",
            employer: "Managers use them to guide performance reviews and general behaviour.",
          },
        },
        {
          id: "C3d",
          points: 5,
          healthy: true,
          text: {
            employee:
              "They are our \"shared language\"; we use them daily to make decisions and hold each other accountable.",
            employer:
              "They are our \"shared language\"; people use them daily to make decisions and hold each other accountable.",
          },
        },
      ],
    },

    // ── Individual voice ───────────────────────────────────────────────────
    {
      id: "V1",
      pillar: "voice",
      prompt: {
        employee:
          "During a team meeting, you have an idea that completely contradicts the CEO's direction. What do you do?",
        employer:
          "During a team meeting, someone has an idea that completely contradicts the CEO's direction. What do they most likely do?",
      },
      options: [
        {
          id: "V1a",
          points: 5,
          healthy: true,
          text: {
            employee: "I say it immediately; I know the leadership values the best idea over their own idea.",
            employer: "They say it there and then; they know leadership values the best idea over its own.",
          },
        },
        {
          id: "V1b",
          points: 4,
          healthy: true,
          text: {
            employee: "I wait until after the meeting to mention it privately to my direct manager.",
            employer: "They wait until after the meeting and raise it privately with their manager.",
          },
        },
        {
          id: "V1c",
          points: 3,
          healthy: false,
          text: {
            employee: "I phrase it as a \"question\" to see if I can nudge the conversation in a different direction.",
            employer: "They phrase it as a \"question\" to try to nudge the conversation another way.",
          },
        },
        {
          id: "V1d",
          points: 1,
          healthy: false,
          text: {
            employee: "I keep it to myself; it's easier to just execute the plan as it was given.",
            employer: "They keep it to themselves; it's easier to execute the plan as given.",
          },
        },
      ],
    },
    {
      id: "V2",
      pillar: "voice",
      prompt: {
        employee: "How does the organisation react when someone sticks their neck out for a new idea and it fails?",
        employer: "How does the organisation react when someone sticks their neck out for a new idea and it fails?",
      },
      options: [
        {
          id: "V2a",
          points: 2,
          healthy: false,
          text: {
            employee:
              "We tend to move back to \"business as usual\" and become more cautious about future risks.",
            employer:
              "We move back to \"business as usual\" and become more cautious about future risks.",
          },
        },
        {
          id: "V2b",
          points: 5,
          healthy: true,
          text: {
            employee: "We conduct a \"blameless review\" to extract the lesson and encourage the next experiment.",
            employer: "We run a \"blameless review\" to extract the lesson and encourage the next experiment.",
          },
        },
        {
          id: "V2c",
          points: 1,
          healthy: false,
          text: {
            employee: "It's mostly side-eyes that make that person feel isolated and unlikely to try again.",
            employer: "Mostly side-eyes that leave that person isolated and unlikely to try again.",
          },
        },
        {
          id: "V2d",
          points: 4,
          healthy: true,
          text: {
            employee: "We support them to fix the error and focus on getting back on track as quickly as possible.",
            employer: "We support them to fix it and focus on getting back on track quickly.",
          },
        },
      ],
    },
    {
      id: "V3",
      pillar: "voice",
      prompt: {
        employee:
          "Do you feel that your unique perspective (your background and experience) is actually used here?",
        employer:
          "Is each person's unique perspective (their background and experience) actually used here?",
      },
      options: [
        {
          id: "V3a",
          points: 5,
          healthy: true,
          text: {
            employee: "Yes; leadership actively seeks out my \"different\" take on problems.",
            employer: "Yes; leadership actively seeks out people's \"different\" takes on problems.",
          },
        },
        {
          id: "V3b",
          points: 1,
          healthy: false,
          text: {
            employee: "Not really; I am expected to follow the \"company way\" of thinking.",
            employer: "Not really; people are expected to follow the \"company way\" of thinking.",
          },
        },
        {
          id: "V3c",
          points: 2,
          healthy: false,
          text: {
            employee: "I'm asked for my opinion, but I'm not sure it actually changes the final decision.",
            employer: "We ask for opinions, but they rarely change the final decision.",
          },
        },
        {
          id: "V3d",
          points: 3,
          healthy: false,
          text: {
            employee: "Yes, on projects that are directly related to my specific job title.",
            employer: "Yes, but only on work directly related to their job title.",
          },
        },
      ],
    },

    // ── Collective commitment ──────────────────────────────────────────────
    {
      id: "M1",
      pillar: "commitment",
      prompt: {
        employee:
          "You see a teammate struggling with a task that is NOT in your job description. What is your reaction?",
        employer:
          "Someone sees a teammate struggling with a task that is NOT in their job description. What usually happens?",
      },
      options: [
        {
          id: "M1a",
          points: 1,
          healthy: false,
          text: {
            employee: "I stay focused on my own work; I don't want to overstep.",
            employer: "They stay focused on their own work; they don't want to overstep.",
          },
        },
        {
          id: "M1b",
          points: 5,
          healthy: true,
          text: {
            employee: "I jump in to help because their failure is our failure as a team.",
            employer: "They jump in to help, because one person's failure is the team's failure.",
          },
        },
        {
          id: "M1c",
          points: 4,
          healthy: true,
          text: {
            employee: "I actively find and recommend resources or people who can help them move faster.",
            employer: "They actively find resources or people who can help their teammate move faster.",
          },
        },
        {
          id: "M1d",
          points: 2,
          healthy: false,
          text: {
            employee: "I offer a few tips if they ask, but I don't take on any of the actual work.",
            employer: "They offer a few tips if asked, but take on none of the actual work.",
          },
        },
      ],
    },
    {
      id: "M2",
      pillar: "commitment",
      prompt: {
        employee: "When the company hits a major milestone, how much of that \"win\" do you feel is yours?",
        employer: "When the company hits a major milestone, how much of that \"win\" do your people feel is theirs?",
      },
      options: [
        {
          id: "M2a",
          points: 1,
          healthy: false,
          text: {
            employee: "Not much: it feels like the leadership's win, and I was just a \"helper.\"",
            employer: "Not much: it feels like leadership's win, and they were just \"helpers.\"",
          },
        },
        {
          id: "M2b",
          points: 3,
          healthy: false,
          text: {
            employee: "I feel proud for the company, but I don't see my direct link to the success.",
            employer: "They feel proud for the company, but don't see their direct link to it.",
          },
        },
        {
          id: "M2c",
          points: 2,
          healthy: false,
          text: {
            employee: "I feel happy because it usually means the company is stable and my job is safe.",
            employer: "They feel relieved, because it means the company is stable and their jobs are safe.",
          },
        },
        {
          id: "M2d",
          points: 5,
          healthy: true,
          text: {
            employee: "I feel like a proud contributor; I can point to exactly how my work helped us get there.",
            employer: "They feel like proud contributors; they can point to exactly how their work got us there.",
          },
        },
      ],
    },
    {
      id: "M3",
      pillar: "commitment",
      prompt: {
        employee: "What is the general attitude toward \"overtime\" or \"extra effort\" when a project is at risk?",
        employer: "What is the general attitude toward \"overtime\" or \"extra effort\" when a project is at risk?",
      },
      options: [
        {
          id: "M3a",
          points: 2,
          healthy: false,
          text: {
            employee:
              "We do it because we have to, but there is a lot of grumbling and expressed dissatisfaction.",
            employer:
              "People do it because they have to, but there is a lot of grumbling and dissatisfaction.",
          },
        },
        {
          id: "M3b",
          points: 1,
          healthy: false,
          text: {
            employee: "Most people leave at 5 PM regardless; we don't feel \"invested\" enough to stay late.",
            employer: "Most people leave at 5 PM regardless; they don't feel \"invested\" enough to stay.",
          },
        },
        {
          id: "M3c",
          points: 3,
          healthy: false,
          text: {
            employee:
              "We do it to resolve the immediate problem, but we also hope to be compensated or \"paid back\" later in some way.",
            employer:
              "People do it to fix the immediate problem, but expect to be compensated or \"paid back\" later.",
          },
        },
        {
          id: "M3d",
          points: 5,
          healthy: true,
          text: {
            employee: "We do it naturally; we are committed to the outcome, not just the hours on the clock.",
            employer: "It happens naturally; people are committed to the outcome, not the hours on the clock.",
          },
        },
      ],
    },
  ],

  bands: [
    { condition: "Great", min: 90, color: "#2F7D5B" },
    { condition: "Good", min: 80, color: "#7FA650" },
    { condition: "Fair", min: 70, color: "#D9A33A" },
    { condition: "Weak", min: 60, color: "#D9733A" },
    { condition: "Critical", min: 0, color: "#B8433A" },
  ],
  highThreshold: 80,
  minTeamResponses: 5,
  maxTeamResponses: 50,

  archetypes: [
    {
      id: "compass",
      rank: 1,
      name: "The True Compass",
      profile: "HHHH",
      summary: "A team that feels safe, knows where it is going, speaks up and owns the outcome.",
      description:
        "People trust each other, understand what matters, disagree in the open and take ownership beyond their job titles. This is rare. The risk now is complacency: healthy cultures erode quietly when growth, new leaders or pressure arrive.",
      nextSteps: [
        "Write down what makes this work so new hires and new managers inherit it.",
        "Re-run the index every quarter; watch for any pillar slipping below Good.",
        "Stress-test it: ask how decisions would be made in a bad quarter.",
      ],
    },
    {
      id: "polite-machine",
      rank: 2,
      name: "The Polite Machine",
      profile: "HHLH",
      summary: "Safe, clear and committed, but people agree more than they really do.",
      description:
        "The team is aligned and works hard, and people feel looked after. But disagreement goes quiet, especially upwards. Leaders hear consensus that isn't really there, and the best ideas stay in people's heads.",
      nextSteps: [
        "Make dissent a ritual: one named challenger in every big decision.",
        "Leaders go last in discussions and ask \"what are we missing?\"",
        "Publicly credit someone whose disagreement changed a decision.",
      ],
    },
    {
      id: "comfortable-club",
      rank: 3,
      name: "The Comfortable Club",
      profile: "HHHL",
      summary: "A pleasant, open, well-informed team where ownership stops at the job description.",
      description:
        "People feel safe, know the plan and speak their minds, yet the company's goals feel like someone else's problem. Effort is fair but rarely discretionary, and wins don't feel shared.",
      nextSteps: [
        "Connect every role to a company outcome people can point to.",
        "Share wins with names attached, not just numbers.",
        "Ask teams to own one cross-functional goal each quarter.",
      ],
    },
    {
      id: "high-wire",
      rank: 4,
      name: "The High-Wire Act",
      profile: "LHHH",
      summary: "Clear, vocal and committed, but performing without a safety net.",
      description:
        "People know the goals, push hard and say what they think, but they don't feel safe with each other. Mistakes get hidden and relationships are transactional. It works until someone falls.",
      nextSteps: [
        "Leaders share their own mistakes first, in public channels.",
        "Separate learning reviews from performance reviews.",
        "Check how leadership decisions are explained to the people they affect.",
      ],
    },
    {
      id: "busy-family",
      rank: 5,
      name: "The Busy Family",
      profile: "HLHH",
      summary: "Close, outspoken and committed, but pulling in different directions.",
      description:
        "There is real warmth, honest debate and plenty of effort, but no shared compass. Priorities change with whatever is on fire, so energy is spent and progress is hard to see.",
      nextSteps: [
        "Pick one company priority per quarter and repeat it until people are bored of it.",
        "Show each team how its work maps to that priority.",
        "Turn values into decisions people make weekly, not words on a wall.",
      ],
    },
    {
      id: "debate-stage",
      rank: 6,
      name: "The Debate Stage",
      profile: "LLHH",
      summary: "A vocal, committed team working without a safety net or a shared compass.",
      description:
        "People speak up and care about the outcome, but they don't feel safe with each other and aren't sure where the company is going. Debate is loud but doesn't land, and commitment burns out without direction or trust beneath it.",
      nextSteps: [
        "Agree and broadcast the one priority that matters this quarter.",
        "Make it safe to admit mistakes, starting with leadership.",
        "Turn debates into decisions: close every discussion with an owner and a date.",
      ],
    },
    {
      id: "quiet-office",
      rank: 7,
      name: "The Quiet Office",
      profile: "HHLL",
      summary: "Calm and well-informed, but quiet and detached.",
      description:
        "People feel safe and understand the plan, but they don't speak up and don't feel the goals are theirs. It feels fine on the surface. Underneath, energy is low and good people are drifting.",
      nextSteps: [
        "Invite input on real decisions, then show what changed because of it.",
        "Give people ownership of outcomes, not just tasks.",
        "Have honest one-on-ones about what would make people care more.",
      ],
    },
    {
      id: "grind",
      rank: 8,
      name: "The Grind",
      profile: "LHLH",
      summary: "Everyone knows the targets and hits them, but no one feels safe enough to speak.",
      description:
        "Goals are clear and people deliver, but out of pressure rather than trust. Disagreement is risky, mistakes are hidden and commitment is running on fear. Burnout and sudden exits are likely.",
      nextSteps: [
        "Audit how mistakes and failed ideas are handled, starting at the top.",
        "Create an anonymous channel for concerns and act visibly on it.",
        "Reward people who raise problems early.",
      ],
    },
    {
      id: "burnout-track",
      rank: 9,
      name: "The Burnout Track",
      profile: "LLLH",
      summary: "People are still pushing hard, but without safety, direction or a voice.",
      description:
        "Commitment is the only thing holding this together. People care, but they feel unsafe, unclear and unheard. That kind of commitment does not last; it turns into exits.",
      nextSteps: [
        "Thank the people carrying this, specifically and soon.",
        "Clarify direction before asking for more effort.",
        "Get outside help to rebuild trust; this rarely fixes itself.",
      ],
    },
    {
      id: "silent-drift",
      rank: 10,
      name: "The Silent Drift",
      profile: "LLLL",
      summary: "Low trust, low clarity, little voice and little ownership. The culture is drifting.",
      description:
        "This is a serious reading, not a final one. People feel unsafe, unsure of direction, unheard and detached. The good news is that the pattern is clear, and every pillar can move once leadership decides to act.",
      nextSteps: [
        "Acknowledge the result openly with your team; it builds trust on its own.",
        "Pick one pillar, start with trust, and make one visible change this month.",
        "Book a Deep-Dive to plan the first 90 days.",
      ],
    },
  ],

  // Empty: unmapped profiles use the nearest-archetype rule (ties → less healthy).
  profileOverrides: {},

  pillarContent: {
    trust: {
      High: {
        diagnosis:
          "{healthy} of {total} answers on trust were healthy. People feel safe raising mistakes and believe leadership has their back.",
        cause:
          "Leaders model openness about their own errors, and mistakes are treated as information rather than evidence against someone.",
        impact:
          "Problems surface early, collaboration is easy and people spend energy on the work instead of protecting themselves.",
        recommendations: [
          "Keep leaders sharing their own mistakes in public channels.",
          "Protect trust during growth: brief every new manager on how mistakes are handled here.",
        ],
      },
      Low: {
        diagnosis:
          "Only {healthy} of {total} answers on trust were healthy. Many people are looking over their shoulders.",
        cause:
          "Usually a pattern, not a person: mistakes have been punished or exposed, decisions feel made without people in mind, or interactions stay on the surface.",
        impact:
          "Errors get hidden until they're expensive, people perform a work persona, and good people leave quietly.",
        recommendations: [
          "Leadership goes first: share a recent mistake and what was learned, in the open.",
          "Separate learning reviews from performance reviews so honesty isn't a career risk.",
        ],
      },
    },
    clarity: {
      High: {
        diagnosis:
          "{healthy} of {total} answers on clarity were healthy. People know what matters and how their work connects to it.",
        cause: "Priorities are few, repeated often and tied to individual roles.",
        impact: "Effort points the same way, decisions are faster and progress is visible.",
        recommendations: [
          "Keep the quarterly priority loud; repeat it more than feels necessary.",
          "Make values show up in decisions people can name, not just on the wall.",
        ],
      },
      Low: {
        diagnosis:
          "Only {healthy} of {total} answers on clarity were healthy. People are unsure where {company} is going or how they contribute.",
        cause:
          "Priorities change with whatever is urgent, updates are infrequent, or values exist on paper but not in decisions.",
        impact:
          "Energy is spent but progress is hard to see. People optimise for avoiding complaints instead of moving the company forward.",
        recommendations: [
          "Name one company priority this quarter and show each team how its work maps to it.",
          "Turn each core value into one behaviour you will reward or challenge this month.",
        ],
      },
    },
    voice: {
      High: {
        diagnosis:
          "{healthy} of {total} answers on voice were healthy. People disagree openly, even with senior leaders.",
        cause: "Leaders reward challenge, and failed ideas are reviewed without blame.",
        impact: "Better ideas win, risks are spotted early and people feel their experience counts.",
        recommendations: [
          "Make sure debates end in decisions with an owner and a date.",
          "Keep blameless reviews as a habit, especially after visible failures.",
        ],
      },
      Low: {
        diagnosis:
          "Only {healthy} of {total} answers on voice were healthy. Disagreement goes quiet, especially upwards.",
        cause:
          "Past challenges were ignored or penalised, failed ideas led to side-eyes, or input is asked for but rarely changes anything.",
        impact:
          "Leaders hear consensus that isn't real, mistakes in direction are spotted late, and people stop offering ideas.",
        recommendations: [
          "Leaders speak last in meetings and ask \"what are we missing?\"",
          "Show the team one decision that changed because someone disagreed.",
        ],
      },
    },
    commitment: {
      High: {
        diagnosis:
          "{healthy} of {total} answers on commitment were healthy. People own the company's goals beyond their job descriptions.",
        cause: "People see how their work drives the company's wins and share in them.",
        impact: "Discretionary effort is high and teams cover for each other without being asked.",
        recommendations: [
          "Watch for burnout: high commitment needs protecting, not exploiting.",
          "Keep crediting contributions by name when the company wins.",
        ],
      },
      Low: {
        diagnosis:
          "Only {healthy} of {total} answers on commitment were healthy. The company's goals feel like someone else's.",
        cause:
          "People can't see their link to the company's success, or extra effort has gone unrecognised.",
        impact: "Effort stays within the job description and wins feel like leadership's, not the team's.",
        recommendations: [
          "Connect every role to one company outcome people can point to.",
          "Recognise extra effort quickly and specifically, not just in pay reviews.",
        ],
      },
    },
  },

  brand: {
    productName: "Culture Health Index",
    footer: "Victor Fatanmi's Culture Health Index",
    preparedBy: "Victor Fatanmi",
    credit: "Developed by the CEO of FourthCanvas",
    senderName: "Victor Fatanmi",
    senderEmail: "victor@culturehealthindex.com",
    contactEmail: "victor@fourthcanvas.co",
    bookingUrl: "https://cal.com/placeholder/culture-health-deep-dive",
    deepDiveName: "Culture Health Deep-Dive",
    tagline: "Culture is the compass, commitment is the fuel.",
  },
};
