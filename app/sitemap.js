import { getAllJobs } from '@/lib/data';
import { SITE_URL } from '@/lib/constants';

export const dynamic = 'force-static';

export default function sitemap() {
  const jobs = getAllJobs().map((j) => ({
    url: `${SITE_URL}/jobs/${j.id}`,
    lastModified: new Date(j.posted_at),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));
  return [
    { url: `${SITE_URL}/`, lastModified: new Date(), changeFrequency: 'hourly', priority: 1 },
    { url: `${SITE_URL}/about`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.4 },
    ...jobs,
  ];
}
