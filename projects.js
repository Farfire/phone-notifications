// `name` is the title of the notification and its group in Bark. `logo` is a file in public/logos.
// The iPhone keeps a logo forever under its URL: to change one, give the file a new name.
export const projects = {
  'agent-status-monitor': { name: 'Agent Status Monitor', logo: 'agent-status-monitor.png' },
  'ai-video-channel': { name: 'AI Video Channel', logo: 'ai-video-channel-2.png' },
  anomalydino: { name: 'AnomalyDINO', logo: 'anomalydino-2.png' },
  'beacon-arousal-detection': { name: 'Beacon Arousal Detection', logo: 'beacon-arousal-detection-3.png' },
  'birthday-reminder': { name: 'Birthdays', logo: 'birthday-reminder-2.png' },
  'colab-credits': { name: 'Colab Credits', logo: 'colab-credits.png' },
  hubia: { name: 'HubIA GPU Server', logo: 'hubia-2.png' },
  'job-master': { name: 'Job Master', logo: 'job-master-2.png' },
  'job-research-dashboard': { name: 'Job Research Dashboard', logo: 'job-research-dashboard-2.png' },
  'jow-groceries': { name: 'Jow Groceries', logo: 'jow-groceries.png' },
  'kitchen-remodel-3d': { name: 'Kitchen Remodel 3D', logo: 'kitchen-remodel-3d.png' },
  macbook: { name: 'MacBook', logo: 'macbook-2.png' },
  'nyc-housing-watcher': { name: 'NYC Housing', logo: 'nyc-housing-watcher-3.png' },
  orca: { name: 'Orca', logo: 'orca.png' },
  'paid-tasks-finder': { name: 'Paid Tasks Finder', logo: 'paid-tasks-finder-2.png' },
  'sia-fraud-detection': { name: 'SIA Fraud Detection', logo: 'sia-fraud-detection-6.png' },
};

const upper = new Set(['ai', 'nyc', 'sia', 'dgx', 'qa', 'rag', 'cv', '3d']);
const words = slug => slug.split('-').map(w => upper.has(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)).join(' ');

// Accepts "Beacon Arousal" or "beacon-arousal" for beacon-arousal-detection. A project without a logo gets the yellow bell.
export function findProject(text) {
  const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!slug) return null;
  const key = Object.hasOwn(projects, slug) ? slug : Object.keys(projects).find(k => k.startsWith(`${slug}-`));
  return key ? projects[key] : { name: words(slug), logo: 'general-4.png' };
}
