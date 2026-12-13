import React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { LiveData, LiveLoader, MetaAccountsView, MetaPost } from './MetaAccountsView';
import { friendlyMetaError } from '@/services/integrations/facebookOAuthService';

const GRAPH = 'https://graph.facebook.com/v21.0';

interface GraphMedia {
  id: string;
  caption?: string;
  media_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  timestamp: string;
  like_count?: number;
  comments_count?: number;
}

/** Reads followers and recent media straight from Meta; nothing is kept in the browser. */
const syncInstagramMedia: LiveLoader = async (accounts) => {
  const data: LiveData = { posts: [], followers: {} };
  for (const account of accounts) {
    const token = encodeURIComponent(account.token);
    const profile = await (await fetch(`${GRAPH}/${account.id}?fields=followers_count&access_token=${token}`)).json();
    if (profile.error) {
      data.problem = `${account.name}: ${friendlyMetaError(profile.error)}`;
      continue;
    }
    data.followers[account.id] = Number(profile.followers_count ?? 0);
    const media = await (
      await fetch(
        `${GRAPH}/${account.id}/media?fields=id,caption,media_type,media_url,thumbnail_url,timestamp,like_count,comments_count&limit=25&access_token=${token}`
      )
    ).json();
    if (media.error) data.problem = `${account.name}: ${friendlyMetaError(media.error)}`;
    data.posts.push(
      ...((media.data ?? []) as GraphMedia[]).map(
        (item): MetaPost => ({
          id: item.id,
          accountId: account.id,
          accountName: account.name,
          text: item.caption || '',
          createdAt: item.timestamp,
          likes: item.like_count ?? 0,
          comments: item.comments_count ?? 0,
          imageUrl: item.media_type === 'VIDEO' ? item.thumbnail_url : item.media_url,
        })
      )
    );
  }
  data.posts.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return data;
};

/** Likes and comments by posting day, from the posts Meta returned. */
const engagementChart = (posts: MetaPost[]) => {
  const byDay = new Map<string, { day: string; likes: number; comments: number }>();
  for (const post of [...posts].reverse()) {
    const day = new Date(post.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const entry = byDay.get(day) ?? { day, likes: 0, comments: 0 };
    entry.likes += post.likes;
    entry.comments += post.comments;
    byDay.set(day, entry);
  }
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5">
      <h2 className="text-base font-bold text-slate-900 mb-3">Engagement on recent posts</h2>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={[...byDay.values()]}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="day" fontSize={12} />
            <YAxis allowDecimals={false} fontSize={12} />
            <Tooltip />
            <Bar dataKey="likes" fill="#EC4899" radius={[6, 6, 0, 0]} />
            <Bar dataKey="comments" fill="#5B5BF6" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export const InstagramAccountsPage: React.FC = () => (
  <MetaAccountsView platform="instagram" load={syncInstagramMedia} chart={engagementChart} />
);
