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
  tagline: "Personal Jain matchmaking, built on trust and tradition.",
  description:
    "Jain Match is a personal matchmaking service for Jain families and individuals in India and abroad. Private biodata, handpicked introductions and contact shared only after a mutual yes.",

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
    eyebrow: "Jain-only personal matchmaking",
    titleLead: "Finding the right life partner,",
    titleAccent: "the Jain way.",
    description:
      "Jain Match is a personal matchmaking service for Jain families and individuals. We take time to understand you, then handpick introductions that respect your values, your family and your preferences — privately, and with consent.",
    primaryCta: "Start a conversation",
    secondaryCta: "See how it works",
    chips: [
      "Jain-only network",
      "Private by default",
      "Personal matchmaker",
    ],
    promise: {
      eyebrow: "A more thoughtful way to meet",
      title: "Personal introductions, never a public directory.",
      points: [
        "Your biodata stays private",
        "Matches handpicked by a real matchmaker",
        "Contact shared only after a mutual yes",
      ],
      footnote: "No browsing. No unwanted messages.",
    },
  },

  video: {
    eyebrow: "How it works",
    title: "See the whole journey, from first hello to family introduction",
    description:
      "A short walkthrough of how Jain Match works — what happens after you reach out, how matches are curated, and how your privacy is protected at every step.",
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
      "First conversation",
      "Share your biodata",
      "Curated matches",
      "Mutual yes",
      "Families connect",
    ],
  },

  steps: [
    {
      title: "Reach out",
      description:
        "Send us a WhatsApp message, call, or email. We start with a relaxed, no-pressure conversation.",
    },
    {
      title: "Share your story",
      description:
        "Tell us about yourself, your family and what you're looking for. Your biodata and preferences stay strictly private.",
    },
    {
      title: "We curate matches",
      description:
        "Our matchmaker studies every preference and handpicks a small number of genuinely suitable profiles for you.",
    },
    {
      title: "Mutual consent",
      description:
        "When there is interest on both sides, biodata is shared privately and we confirm a mutual yes before contact details move.",
    },
    {
      title: "Meet with confidence",
      description:
        "Families connect directly when both are ready, with our matchmaker available for guidance along the way.",
    },
  ],

  privacyNote:
    "Profiles are never publicly browsable. Every introduction is personal, handpicked and shared only with your consent.",

  values: [
    {
      icon: "shield",
      title: "Privacy comes first",
      description:
        "Your biodata, photos and contact details are never public. We share them only where there is a mutual yes.",
    },
    {
      icon: "sparkles",
      title: "Rooted in Jain values",
      description:
        "We understand Jain families, traditions, communities and the expectations that come with them.",
    },
    {
      icon: "users",
      title: "A real person, not just an algorithm",
      description:
        "Compatibility tools help us shortlist, but a matchmaker who knows your story makes the final call.",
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
        "Personal matchmaking for families in Gujarat, Maharashtra, Rajasthan, Delhi, Karnataka and beyond.",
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
        "The process felt personal from the first call. We never had to scroll through a website or share our details with strangers.",
      name: "Family of a bride",
      context: "Ahmedabad",
      placeholder: true,
    },
    {
      quote:
        "Our matchmaker understood exactly what our son was looking for. The first introduction was already a great fit.",
      name: "Parents",
      context: "Mumbai",
      placeholder: true,
    },
    {
      quote:
        "Moving back to India made things complicated. Jain Match introduced us to a family who understood our situation.",
      name: "NRI couple",
      context: "London",
      placeholder: true,
    },
  ],

  faqs: [
    {
      question: "Can I browse profiles on this website?",
      answer:
        "No. Jain Match is a personal matchmaking service, not a public directory. You share your preferences with us and we handpick introductions for you. No profile is ever browsable online.",
    },
    {
      question: "How is my biodata protected?",
      answer:
        "Your biodata, photos and contact information are stored securely and shared privately, only with your consent. Contact details are exchanged only after a mutual yes.",
    },
    {
      question: "How are matches chosen?",
      answer:
        "We combine our compatibility framework with the judgement of an experienced matchmaker. Every suggestion is reviewed against your preferences, values and family expectations before it reaches you.",
    },
    {
      question: "How do we get started?",
      answer:
        "Message us on WhatsApp, call, or email. We'll schedule a short, confidential call to understand you and explain how the process works.",
    },
    {
      question: "Do you work with NRI families and second marriages?",
      answer:
        "Yes. We work with Jain families across India and abroad, including NRI families and individuals seeking a second marriage. Please mention it on your first call so we can match you appropriately.",
    },
    {
      question: "What are your fees?",
      answer:
        "We discuss fees transparently on your first call, after understanding what you're looking for. There is no charge to start a conversation.",
    },
  ],

  footer: {
    disclaimer:
      "Jain Match facilitates introductions only. Background verification, communication and final decisions rest with the individuals and families involved.",
  },
};

export const contactLinks = {
  whatsapp: `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    "Jai Jinendra! I'd like to know more about Jain Match matchmaking.",
  )}`,
  phone: `tel:${siteConfig.contact.phoneNumber}`,
  email: `mailto:${siteConfig.contact.email}`,
};
