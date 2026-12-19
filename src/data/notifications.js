export const defaultNotificationSettings = {
  enabled: true,
  frequency: 'always', // 'always' (rotates sequentially on every home visit) | 'session' | 'daily'
  delaySeconds: 1.5,
  theme: 'apple-light', // 'apple-light' | 'apple-dark'
  showLauncher: true
};

export const defaultNotificationItems = [
  {
    id: 1,
    category: 'Upcoming Event',
    layoutMode: 'portrait-card', // 'portrait-card' | 'portrait-poster'
    title: "Lumina'26 X'mas Event",
    accentTitle: 'is Coming — Stay Tuned',
    eventDate: '24th Dec 2026',
    venue: 'Jerush Dentofacial & Cosmetic Laser Centre',
    description:
      'Mark your calendar for LUMINA 2K26 on 24th December 2026 — celebrating next-generation dentistry, aesthetic laser artistry, and patient smiles at Jerush.',
    mediaType: 'image',
    mediaUrl: '/images/infrastructure/centres-of-excellence.webp',
    ctaText: 'Explore Events',
    ctaLink: '/events',
    isActive: true,
    priority: 1
  }
];
