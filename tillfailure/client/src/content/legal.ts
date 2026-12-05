// Legal texts from sections 10, 11 and 12 of the content pack.

export type LegalSection = { id: string; title: string; paragraphs?: string[]; list?: string[] };

export type LegalDoc = {
  title: string;
  updated: string;
  intro?: string;
  sections: LegalSection[];
};

export const terms: LegalDoc = {
  title: 'Terms and Conditions',
  updated: 'Last updated: December 2026. Academic demonstration.',
  sections: [
    {
      id: 'who-we-are',
      title: 'Who we are',
      paragraphs: [
        'TillfAIlure S.A.P.I. de C.V. is a simulated company created for the E3 course at FIME, UANL. This website is a demonstration. No real sales, charges or shipments take place.',
      ],
    },
    {
      id: 'acceptance',
      title: 'Acceptance',
      paragraphs: ['By creating an account you accept these Terms and our Privacy Notice. You must be 18 or older.'],
    },
    {
      id: 'what-the-service-is',
      title: 'What the service is',
      paragraphs: [
        'TillfAIlure is a fitness tool. It counts repetitions, detects movement patterns associated with risk and gives technique feedback.',
      ],
    },
    {
      id: 'what-the-service-is-not',
      title: 'What the service is not',
      paragraphs: [
        'It is not a medical device or a medical service. It does not diagnose, treat or prevent injuries or diseases. Consult a health professional before starting a training program and whenever you feel pain.',
      ],
    },
    {
      id: 'your-responsibility',
      title: 'Your responsibility',
      paragraphs: [
        "You decide what you train and how much weight you lift. AI suggestions require your approval or your trainer's approval. Stop immediately if you feel pain, dizziness or discomfort.",
      ],
    },
    {
      id: 'ai-limitations',
      title: 'AI limitations',
      paragraphs: [
        'AI can make mistakes. Every recommendation shows a confidence level. Loose or misplaced sensors reduce accuracy.',
      ],
    },
    {
      id: 'account',
      title: 'Account',
      paragraphs: [
        'Keep your password private. We may suspend accounts used to harm others or to access data of other users.',
      ],
    },
    {
      id: 'orders-in-this-demo',
      title: 'Orders in this demo',
      paragraphs: [
        'Orders are saved only to demonstrate the purchase flow. Prices are illustrative. No payment is collected.',
      ],
    },
    {
      id: 'subscriptions',
      title: 'Subscriptions (in a real launch)',
      paragraphs: ['Monthly plans could be cancelled at any time from the account page, with no penalty.'],
    },
    {
      id: 'warranty-and-returns',
      title: 'Warranty and returns (in a real launch)',
      paragraphs: ['12-month warranty for hardware defects and 30-day returns.'],
    },
    {
      id: 'take-back-program',
      title: 'Take-back program',
      paragraphs: ['Pods can be returned for recycling at any time.'],
    },
    {
      id: 'intellectual-property',
      title: 'Intellectual property',
      paragraphs: [
        'The brand, designs and software belong to TillfAIlure. Exercise content is created with certified trainers who are credited and paid.',
      ],
    },
    {
      id: 'prohibited-uses',
      title: 'Prohibited uses',
      paragraphs: [
        'Using our technology or data to monitor workers, set insurance prices, track another person without consent or for any surveillance purpose.',
      ],
    },
    {
      id: 'liability',
      title: 'Liability',
      paragraphs: [
        'To the extent allowed by law, TillfAIlure is not liable for injuries resulting from ignoring safety alerts, training through pain or using the product against these Terms.',
      ],
    },
    {
      id: 'changes',
      title: 'Changes',
      paragraphs: ['We will notify changes in the app and by email before they apply.'],
    },
    {
      id: 'law-and-jurisdiction',
      title: 'Law and jurisdiction',
      paragraphs: ['Mexican law. Courts of Monterrey, Nuevo León.'],
    },
    { id: 'contact', title: 'Contact', paragraphs: ['hello@tillfailure.example'] },
  ],
};

export const privacy: LegalDoc = {
  title: 'Privacy Notice',
  updated: 'Last updated: December 2026. Academic demonstration.',
  intro:
    "Aviso de Privacidad, under Mexico's 2025 Federal Law on the Protection of Personal Data Held by Private Parties.",
  sections: [
    {
      id: 'controller',
      title: 'Controller',
      paragraphs: [
        'TillfAIlure S.A.P.I. de C.V. (simulated), Monterrey, Nuevo León. Data Protection contact: José Pablo Sánchez, privacy@tillfailure.example',
      ],
    },
    {
      id: 'data-we-collect',
      title: 'Data we collect',
      list: [
        'Identification and contact: name, email, birth date, shipping address, phone.',
        'Training data from the suit: motion, posture, repetitions and muscle activity.',
        'Optional health data from your smartwatch: heart rate, sleep, steps and recovery.',
        'Sensitive data: health data is sensitive personal data and is processed only with your express written consent.',
      ],
    },
    {
      id: 'purposes',
      title: 'Purposes',
      list: [
        'Primary: create your account, generate your reports, process orders, safety alerts, support.',
        'Secondary (optional, you can refuse): use anonymized data to improve our models, Academy news.',
      ],
    },
    {
      id: 'consent',
      title: 'Consent',
      paragraphs: [
        'Separate consent for each use: suit data, smartwatch data, sharing with a trainer and model improvement. You can change each one in two taps in the Consent Center.',
      ],
    },
    {
      id: 'what-we-never-do',
      title: 'What we never do',
      paragraphs: ['We never sell your data. We never share it with insurers, employers or advertisers.'],
    },
    {
      id: 'transfers',
      title: 'Transfers',
      paragraphs: [
        'Only to service providers that process data on our behalf (encrypted cloud hosting) under contract, and to your trainer only if you activate it.',
      ],
    },
    {
      id: 'security',
      title: 'Security',
      paragraphs: [
        'Encryption in transit and at rest, role-based access, multi-factor authentication for staff, access logs, annual external audit.',
      ],
    },
    {
      id: 'retention',
      title: 'Retention',
      paragraphs: [
        'Raw sensor data is deleted after 12 months unless you choose to keep it. Account data is deleted when you delete your account.',
      ],
    },
    {
      id: 'arco-rights',
      title: 'ARCO rights',
      paragraphs: [
        'Access, Rectification, Cancellation and Opposition. Use the Account page (export or delete) or write to privacy@tillfailure.example. We answer within the legal deadline.',
      ],
    },
    {
      id: 'cookies',
      title: 'Cookies',
      paragraphs: ['Only essential cookies for login. No advertising trackers.'],
    },
    {
      id: 'changes',
      title: 'Changes',
      paragraphs: ['Published on this page with the update date.'],
    },
  ],
};

export const aiDisclosure: LegalDoc = {
  title: 'AI Disclosure',
  updated: 'Last updated: December 2026. Academic demonstration.',
  sections: [
    {
      id: 'you-are-using-ai',
      title: 'You are using an AI system',
      paragraphs: [
        'The Coach app uses machine learning models to count reps, detect risky movement patterns and score technique.',
      ],
    },
    {
      id: 'where-ai-runs',
      title: 'Where AI runs',
      paragraphs: ['On your phone (real-time alerts) and in an encrypted cloud service (session reports).'],
    },
    {
      id: 'what-ai-never-does',
      title: 'What the AI never does',
      paragraphs: ['Diagnose, decide your weight increases alone, or write medical advice.'],
    },
    {
      id: 'human-control-points',
      title: 'Human control points',
      list: [
        'You or your trainer approve every weight increase.',
        'Certified trainers approve every tip in our library.',
        'The Responsible AI Committee approves every new model.',
      ],
    },
    {
      id: 'tools',
      title: 'Tools in our AI ecosystem',
      list: [
        'PyTorch (training)',
        'TensorFlow Lite (on-phone models)',
        'Google Cloud (encrypted reports)',
        'Apple HealthKit and Google Health Connect (optional health data with consent)',
      ],
      paragraphs: ['Generative AI only helps draft texts, and a person reviews them before publishing.'],
    },
    {
      id: 'report-a-problem',
      title: 'Report a problem',
      paragraphs: ['Button on every report and every page. A real person answers within 72 hours.'],
    },
  ],
};
