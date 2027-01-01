/**
 * Public website content and contact details for Jain Match.
 *
 * Everything the public pages show lives here so copy, links and the
 * explainer video can be updated without touching the layout.
 *
 * PLACEHOLDERS: replace the WhatsApp number, phone number and email
 * below before sharing the site publicly.
 */

export const siteConfig = {
  brand: "Jain Match",
  tagline: "Jain-only matchmaking, on WhatsApp and online.",
  description:
    "Jain Match (JMM) is a Jain-only matchmaking service that works on WhatsApp and the web. Register in minutes, get approved within 24 hours, and receive suitable matches found by our matching system. Contact details are shared only when both sides accept.",

  contact: {
    // TODO: replace placeholders with the real contact details.
    // WhatsApp number in international format, digits only (e.g. 919876543210).
    whatsappNumber: "91XXXXXXXXXX",
    whatsappDisplay: "+91 XXXXX XXXXX",
    // Phone number shown to visitors and used for the tel: link.
    phoneDisplay: "+91 XXXXX XXXXX",
    phoneNumber: "+91XXXXXXXXXX",
    email: "hello@jainmatch.example",
    hours: "Mon–Sat · 10:00 AM – 7:00 PM IST",
    serviceArea: "India & NRI families worldwide",
    replyTime: "We usually reply within one working day.",
  },

  nav: [
    { label: "How it works", href: "#how-it-works" },
    { label: "Why Jain Match", href: "#why-us" },
    { label: "Who we help", href: "#who-we-help" },
    { label: "Stories", href: "#stories" },
    { label: "FAQ", href: "#faq" },
    { label: "Contact", href: "#contact" },
  ],

  hero: {
    eyebrow: "Jain-only matchmaking on WhatsApp & online",
    titleLead: "Finding the right life partner,",
    titleAccent: "the Jain way.",
    description:
      "Jain Match is a Jain-only matchmaking service that works on WhatsApp and right here on our website. Register in minutes, get approved within 24 hours, and let our matching system find suitable profiles from our Jain network — privately, and with your consent.",
    primaryCta: "Register on website",
    whatsappCta: "Register on WhatsApp",
    secondaryCta: "See how it works",
    chips: [
      "Jain-only network",
      "Works on WhatsApp & web",
      "Contacts shared only on mutual yes",
    ],
    promise: {
      eyebrow: "A more thoughtful way to meet",
      title: "Smart matching, never a public directory.",
      points: [
        "Your biodata stays private",
        "Matches found by our matching system",
        "Contacts shared only when both sides accept",
      ],
      footnote: "No app. No profile browsing.",
    },
  },

  video: {
    eyebrow: "How it works",
    title: "See the whole journey, from first hello to family introduction",
    description:
      "A short walkthrough of how Jain Match works — how registration and approval happen on WhatsApp and the website, how matches reach you, and how your privacy is protected at every step.",
    // Leave both URLs empty to show the polished "coming soon" poster.
    // YouTube: paste a full watch/short/youtu.be link (unlisted is fine).
    // Local file: upload to public/videos/ and set mp4Url, e.g. "/videos/how-it-works.mp4".
    youtubeUrl: "",
    mp4Url: "",
    // Optional image shown behind the play button, e.g. "/images/video-poster.jpg".
    posterImage: "",
    durationLabel: "Explainer video · 2–3 min",
    placeholderTitle: "Explainer video coming soon",
    placeholderBody:
      "We're putting the finishing touches on a short video that walks you through the full process.",
    chapters: [
      'Register with "hi" or online',
      "Approved in 24 hrs",
      "Weekly & on-demand matches",
      "7 days to respond",
      "Contacts on mutual yes",
    ],
  },

  steps: [
    {
      title: "Reach out your way",
      description:
        'Register right here on the website, or simply send "hi" to our WhatsApp number. No app to download, and no account needed.',
    },
    {
      title: "We review and approve in 24 hours",
      description:
        "Share your details and what you're looking for in a partner. Our team reviews every registration and you'll be approved within 24 hours — you'll hear from us on WhatsApp.",
    },
    {
      title: "Get matched by our matching system",
      description:
        "Once you have access, our matching system searches all Jain profiles and sends suitable matches to you on WhatsApp — no scrolling or searching needed.",
    },
    {
      title: "Accept or decline within 7 days",
      description:
        "Every match arrives as a request on WhatsApp. You have 7 days to accept or decline. Up to 5 matches can be waiting at a time — as you clear them, more can be sent.",
    },
    {
      title: "Contacts shared on mutual yes",
      description:
        "When both sides accept, we share contact numbers with each other on WhatsApp so you can talk directly.",
    },
    {
      title: "Move forward with confidence",
      description:
        "Take the conversation forward at your own pace. We're here for any questions about the process, and we encourage families to verify details and get to know each other. Final decisions always rest with the individuals and families involved.",
    },
  ],

  matchFlows: {
    eyebrow: "Two ways to receive matches",
    title: "Weekly matches, or request one whenever you're ready.",
    items: [
      {
        tag: "Weekly matches",
        icon: "calendar",
        title: "Sent to you automatically every week",
        description:
          "Every week, our matching system picks suitable matches for you from all Jain profiles and sends them to you on WhatsApp. Accept or decline each match within 7 days.",
      },
      {
        tag: "Request anytime",
        icon: "chat",
        title: 'Just send "hi" on WhatsApp',
        description:
          'Send "hi" on WhatsApp whenever you\'d like another match. If a suitable profile is found, a request goes to both sides on WhatsApp. Once both accept, contact details are shared.',
      },
    ],
  },

  privacyNote:
    "Profiles are never publicly browsable. Registration, matches and approvals all happen privately, and contact details are shared only after a mutual yes.",

  values: [
    {
      icon: "shield",
      title: "Privacy comes first",
      description:
        "Your biodata, photos and contact details are never public. We share them only when both sides accept.",
    },
    {
      icon: "flower",
      title: "Rooted in Jain values",
      description:
        "We understand Jain families, traditions, communities and the expectations that come with them.",
    },
    {
      icon: "sparkles",
      title: "Smart matching, without the endless search",
      description:
        "Our matching system looks across all Jain profiles and brings suitable matches to you — no endless scrolling or searching.",
    },
    {
      icon: "badge",
      title: "Built for serious families",
      description:
        "We work with individuals and families who are ready for a sincere, marriage-minded conversation.",
    },
  ],

  audience: [
    {
      icon: "map",
      title: "Jain families across India",
      description:
        "Matchmaking for families in Gujarat, Maharashtra, Rajasthan, Delhi, Karnataka and beyond.",
    },
    {
      icon: "globe",
      title: "NRI & global Jain families",
      description:
        "Introductions that understand time zones, relocation and the expectations of living abroad.",
    },
    {
      icon: "heart",
      title: "Second marriages",
      description:
        "A discreet, respectful space for widowed or divorced individuals looking for a new beginning.",
    },
    {
      icon: "flower",
      title: "Every Jain community",
      description:
        "Whatever your community, gaccha or regional preferences, we listen first and match accordingly.",
    },
  ],

  // PLACEHOLDER stories for layout preview. Replace with real testimonials
  // (or empty the list to hide the section) and set placeholder to false.
  testimonials: [
    {
      quote:
        "We sent 'hi' on WhatsApp and were approved the next day. The weekly match we received was already a great fit.",
      name: "Family of a bride",
      context: "Ahmedabad",
      placeholder: true,
    },
    {
      quote:
        "The matches sent to us understood what our son was looking for. The first match we accepted turned out to be genuinely compatible.",
      name: "Parents",
      context: "Mumbai",
      placeholder: true,
    },
    {
      quote:
        "Moving back to India made things complicated. The match sent to us came from a family who understood our situation.",
      name: "NRI couple",
      context: "London",
      placeholder: true,
    },
  ],

  faqs: [
    {
      question: "Can I browse profiles on this website?",
      answer:
        "No. Registration, matches and approvals happen privately on WhatsApp and the website, and no profile is ever shown publicly. You tell us what you're looking for and our matching system finds suitable matches for you.",
    },
    {
      question: "Do I need to download an app or create a website account?",
      answer:
        'No. You can register on WhatsApp by sending "hi", or fill in the registration form on this website. There is no app to download and no public profile to browse.',
    },
    {
      question: "How do I register?",
      answer:
        'Send "hi" to our WhatsApp number, or use the registration form on this website. Share your details and what you\'re looking for in a partner. Our team reviews every registration and you\'ll be approved within 24 hours — you\'ll get the confirmation on WhatsApp.',
    },
    {
      question: "How are matches chosen?",
      answer:
        "Our matching system searches all Jain profiles and finds suitable matches for you. You don't need to browse or search through profiles yourself — suitable matches are sent to you on WhatsApp.",
    },
    {
      question: "How will I receive matches?",
      answer:
        'There are two ways. Every week, our matching system sends suitable matches to you on WhatsApp automatically. You can also request a match anytime by sending "hi" on WhatsApp — if a suitable profile is found, both sides receive a request to approve.',
    },
    {
      question:
        "How long do I have to respond, and how many matches can I have?",
      answer:
        "You have 7 days to accept or decline each match. Up to 5 matches can be waiting at a time, and you can receive more as you clear them.",
    },
    {
      question: "When are contact details shared?",
      answer:
        "Only when both sides accept. We then share contact numbers with each other on WhatsApp so you can talk directly.",
    },
    {
      question: "What is Jain Match responsible for?",
      answer:
        "JMM's role is to connect Jain individuals and support them through their partner search — from registration and matching to sharing contact details once both sides accept. We do not verify backgrounds or guarantee a match, and we are not responsible for any mishap during or after the process. We recommend that individuals and families verify details and get to know each other before deciding.",
    },
    {
      question: "What are your fees?",
      answer:
        "We discuss fees transparently on your first call, after understanding what you're looking for. There is no charge to start a conversation.",
    },
    {
      question: "Do you work with NRI families and second marriages?",
      answer:
        "Yes. We work with Jain families across India and abroad, including NRI families and individuals seeking a second marriage. Please mention it on your first call so we can match you appropriately.",
    },
  ],

  disclaimer: {
    eyebrow: "A note on trust and responsibility",
    title: "How we support you — and what stays in your hands",
    body: "Jain Match (JMM) exists to connect Jain individuals for marriage and to support them throughout their search journey. We help with registration, matching and introductions, and we stay available for questions about the process. JMM does not verify family background, education, income, health or other details shared by users, and is not responsible for any mishap — loss, fraud, dispute or inconvenience — that may arise during or after the matchmaking process. Every decision to proceed belongs to the individuals and families involved, and we encourage you to take your time and do your own due diligence.",
  },

  registerPage: {
    badge: "Registration",
    title: "Registration form coming soon",
    description:
      'Our online registration form is being set up. Until then, you can register on WhatsApp in under a minute — just send "hi" to our number.',
    steps: [
      'Send "hi" on WhatsApp',
      "Share your details and what you're looking for in a partner",
      "Get approved within 24 hours on WhatsApp",
    ],
    cta: "Register on WhatsApp",
    note: 'Already registered? Send "hi" on WhatsApp to open your match menu.',
  },

  footer: {
    blurb:
      "Jain-only matchmaking, on WhatsApp and online. Register in minutes and let our matching system find suitable matches for you.",
    disclaimer:
      "Jain Match (JMM) helps connect Jain individuals and supports them in their partner search. JMM does not verify user details and is not responsible for any mishap, loss or dispute arising during or after the matchmaking process. Final decisions rest with the individuals and families involved.",
  },
};

export const contactLinks = {
  whatsapp: `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    "hi",
  )}`,
  phone: `tel:${siteConfig.contact.phoneNumber}`,
  email: `mailto:${siteConfig.contact.email}`,
};
