import React from 'react';
import { LiveData, LiveLoader, MetaAccountsView, MetaPost } from './MetaAccountsView';
import { friendlyMetaError } from '@/services/integrations/facebookOAuthService';

const GRAPH = 'https://graph.facebook.com/v21.0';

interface GraphPost {
  id: string;
  message?: string;
  story?: string;
  created_time: string;
  full_picture?: string;
  likes?: { summary?: { total_count?: number } };
  comments?: { summary?: { total_count?: number } };
}

/** Reads followers and recent posts straight from Meta; nothing is kept in the browser. */
const syncFacebookPagePosts: LiveLoader = async (accounts) => {
  const data: LiveData = { posts: [], followers: {} };
  for (const account of accounts) {
    const token = encodeURIComponent(account.token);
    const profile = await (await fetch(`${GRAPH}/${account.id}?fields=followers_count,fan_count&access_token=${token}`)).json();
    if (profile.error) {
      data.problem = `${account.name}: ${friendlyMetaError(profile.error)}`;
      continue;
    }
    data.followers[account.id] = Number(profile.followers_count ?? profile.fan_count ?? 0);
    const feed = await (
      await fetch(
        `${GRAPH}/${account.id}/posts?fields=id,message,story,created_time,full_picture,likes.summary(true),comments.summary(true)&limit=12&access_token=${token}`
      )
    ).json();
    if (feed.error) data.problem = `${account.name}: ${friendlyMetaError(feed.error)}`;
    data.posts.push(
      ...((feed.data ?? []) as GraphPost[]).map(
        (post): MetaPost => ({
          id: post.id,
          accountId: account.id,
          accountName: account.name,
          text: post.message || post.story || '',
          createdAt: post.created_time,
          likes: post.likes?.summary?.total_count ?? 0,
          comments: post.comments?.summary?.total_count ?? 0,
          imageUrl: post.full_picture,
        })
      )
    );
  }
  data.posts.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return data;
};

export const FacebookAccountsPage: React.FC = () => <MetaAccountsView platform="facebook" load={syncFacebookPagePosts} />;
