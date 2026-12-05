/**
 * Real photos from StockSnap.io, CC0 (public domain): free to use, no attribution required.
 * Downloaded through the Openverse API. Keys are product and program slugs.
 */
export type Photo = { src: string; alt: string; position?: string; source: string };

const stocksnap = (id: string) => `https://stocksnap.io/photo/${id}`;

export const photos: Record<string, Photo> = {
  'smart-suit-kit': {
    src: '/images/smart-suit-kit.jpg',
    alt: 'Athlete in a black long-sleeve compression top stretching before training',
    position: 'center 30%',
    source: stocksnap('male-fitness-XLGET53CAN'),
  },
  'sensor-bands-lite': {
    src: '/images/sensor-bands-lite.jpg',
    alt: 'Athlete holding a deep squat on outdoor stairs',
    position: 'center 45%',
    source: stocksnap('stretching-exercises-RXQFRQK6QP'),
  },
  'coach-plus-monthly': {
    src: '/images/coach-plus-monthly.jpg',
    alt: 'Hands holding a smartphone to check a training report',
    source: stocksnap('iphone-smartphone-41X0O5B15U'),
  },
  'trainer-mode-monthly': {
    src: '/images/trainer-mode-monthly.jpg',
    alt: 'Personal trainer correcting the arm position of an older client',
    source: stocksnap('men-fitness-Q9DNPMZNQT'),
  },
  'gym-package-monthly': {
    src: '/images/gym-package-monthly.jpg',
    alt: 'Bright gym floor with bikes, racks and weights',
    source: stocksnap('gym-interior-LNCLN1NE6K'),
  },
  'core-pod-takeback': {
    src: '/images/core-pod-takeback.jpg',
    alt: 'Row of recycling bins against a white wall',
    source: stocksnap('recycling-bins-H6T8IOA0RX'),
  },
  'ai-assisted-trainer': {
    src: '/images/ai-assisted-trainer.jpg',
    alt: 'Trainer showing a client his results on a tablet',
    source: stocksnap('people-senior-RM3X5RQPVY'),
  },
  'safe-strength-basics': {
    src: '/images/safe-strength-basics.jpg',
    alt: 'Gym member doing a controlled dumbbell curl',
    position: 'center 35%',
    source: stocksnap('girl-gym-00RNNUWGLM'),
  },
  'smart-garment-production': {
    src: '/images/smart-garment-production.jpg',
    alt: 'Spools of thread on an industrial sewing rack',
    source: stocksnap('sewing-string-IOADNBK0WN'),
  },
  'ethical-fitness-sales': {
    src: '/images/ethical-fitness-sales.jpg',
    alt: 'Two people shaking hands to close an honest agreement',
    source: stocksnap('work-business-WQ2JMRIIQB'),
  },
  'community-clinics': {
    src: '/images/community-clinics.jpg',
    alt: 'Coach leading an outdoor exercise session with an older participant',
    source: stocksnap('men-fitness-YWCMXRBDU8'),
  },
};
