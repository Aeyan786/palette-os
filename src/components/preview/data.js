/** Deterministic mock data for the previews (same output on server and client). */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const END = Date.UTC(2026, 11, 8); // fixed "today" so labels never differ between renders

function dayLabel(daysAgo) {
  const d = new Date(END - daysAgo * 86400000);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

function wave(n, seed, base, amp, trend) {
  return Array.from({ length: n }, (_, i) => {
    const t = i / Math.max(1, n - 1);
    const noise = Math.sin((i + seed) * 1.7) * 0.5 + Math.sin((i + seed) * 0.63) * 0.8;
    return Math.round(base * (1 + trend * t) + amp * noise);
  });
}

export const RANGES = [
  { id: '7d', label: '7D', days: 7, prev: 'previous 7 days' },
  { id: '30d', label: '30D', days: 30, prev: 'previous 30 days' },
  { id: '90d', label: '90D', days: 90, prev: 'previous 90 days' },
];

/** Social analytics for one date range: new followers per day plus the KPI tiles. */
export function dashboardData(rangeId) {
  const range = RANGES.find((r) => r.id === rangeId) || RANGES[1];
  const step = range.days === 90 ? 3 : 1;
  const n = Math.floor(range.days / step);
  const labels = Array.from({ length: n }, (_, i) => dayLabel((n - 1 - i) * step));

  return {
    range,
    labels,
    current: wave(n, 3, 160 * step, 26 * step, 0.4),
    previous: wave(n, 11, 140 * step, 22 * step, 0.12),
    kpis: [
      { label: 'Total followers', value: '50.2K', delta: 2.2, upIsGood: true, spark: wave(12, 2, 40, 6, 0.3) },
      { label: 'Engagement rate', value: '6.8%', delta: 4.6, upIsGood: true, spark: wave(12, 5, 30, 3, 0.2) },
      { label: 'Reach', value: '1.24M', delta: 12.4, upIsGood: true, spark: wave(12, 9, 26, 4, 0.4) },
      { label: 'Avg. reply time', value: '1.6h', delta: -8.1, upIsGood: false, spark: wave(12, 13, 20, 3, -0.2) },
    ],
  };
}

/** Audience by age; each group keeps its palette role whatever the order. */
export const AGE_GROUPS = [
  { label: '13–17', value: 9, role: 'accent' },
  { label: '18–28', value: 55, role: 'primary' },
  { label: '29–48', value: 24, role: 'secondary' },
  { label: 'Others', value: 12, role: 'other' },
];

export const CHANNELS = [
  { name: 'Instagram', value: 82, likes: '7.4K', comments: '1.2K', shares: '3.1K' },
  { name: 'LinkedIn', value: 54, likes: '2.9K', comments: '640', shares: '1.4K' },
  { name: 'TikTok', value: 93, likes: '12.6K', comments: '2.3K', shares: '5.8K' },
];

export const ACTIVITY = [
  { label: 'Followers', value: '7.8K', delta: '+4.2%' },
  { label: 'Likes', value: '1.4K', delta: '+2.1%' },
  { label: 'Comments', value: '3.5K', delta: '+3.6%' },
  { label: 'Shares', value: '2,710' },
  { label: 'Saves', value: '4,580' },
  { label: 'Clicks', value: '1,320' },
];

export const POSTS = [
  { id: 1, title: 'Spring drop teaser', channel: 'Instagram', when: 'Today, 9:00 AM', status: 'scheduled', tone: 'primary' },
  { id: 2, title: 'Behind-the-scenes reel', channel: 'TikTok', when: 'Today, 6:30 PM', status: 'review', tone: 'accent' },
  { id: 3, title: 'We’re hiring a designer', channel: 'LinkedIn', when: 'Dec 9, 10:00 AM', status: 'scheduled', tone: 'secondary' },
  { id: 4, title: 'Customer story: Northpoint', channel: 'LinkedIn', when: 'Dec 7, 2:15 PM', status: 'published', tone: 'secondary' },
  { id: 5, title: 'Weekend giveaway', channel: 'Instagram', when: 'Not scheduled', status: 'draft', tone: 'primary' },
];

export const MESSAGES = [
  { name: 'Lena Ortiz', initials: 'LO', text: 'Can we move the launch post to Friday?', time: '2m', unread: true },
  { name: 'Sam Patel', initials: 'SP', text: 'Loved the new carousel. Who designed it?', time: '18m', unread: true },
  { name: 'Northpoint Coffee', initials: 'NC', text: 'Thanks! Sharing it with our team now.', time: '1h' },
];
