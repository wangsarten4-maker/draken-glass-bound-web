import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Heart, MessageSquare, Send } from 'lucide-react';
import { db } from '../firebase';
import { useStore } from '../context/StoreContext';
import { BrandId, CommunityPost, CommunityReply } from '../types/store';
import { BrandHeader } from './BrandHeader';

const LIKED_POSTS_KEY = 'three_doors_liked_community_v1';

const BRAND_LABEL: Record<BrandId, string> = {
  hellbound: 'Hell Bound',
  glasskin: 'Glasskin Nepal',
  draken: 'Draken Studio',
};

function formatDate(value: unknown): string {
  if (!value) return 'Just now';
  try {
    if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
      return (value as { toDate: () => Date }).toDate().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }
    if (typeof value === 'object' && value !== null && 'seconds' in value) {
      return new Date(((value as { seconds: number }).seconds || 0) * 1000).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }
  } catch {
    // ignore
  }
  return 'Recently';
}

function getMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'object' && value !== null && 'toMillis' in value && typeof (value as { toMillis: () => number }).toMillis === 'function') {
    return (value as { toMillis: () => number }).toMillis();
  }
  if (typeof value === 'object' && value !== null && 'seconds' in value) {
    return ((value as { seconds: number }).seconds || 0) * 1000;
  }
  return 0;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function CommunityPage() {
  const { user, isAdmin, setAccountOpen } = useStore();
  const [brandFilter, setBrandFilter] = useState<'all' | BrandId>('all');
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [composerOpen, setComposerOpen] = useState(false);
  const [postBrand, setPostBrand] = useState<BrandId>('draken');
  const [authorName, setAuthorName] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [likedPostIds, setLikedPostIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LIKED_POSTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [openRepliesPostId, setOpenRepliesPostId] = useState<string | null>(null);
  const [repliesByPost, setRepliesByPost] = useState<Record<string, CommunityReply[]>>({});
  const [replyName, setReplyName] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [replyBusy, setReplyBusy] = useState(false);

  useEffect(() => {
    if (user?.displayName && !authorName) setAuthorName(user.displayName);
    if (user?.displayName && !replyName) setReplyName(user.displayName);
  }, [user, authorName, replyName]);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const snap = await getDocs(
        query(collection(db, 'communityPosts'), where('visible', '==', true), limit(100))
      );
      const list = snap.docs
        .map((d) => ({ ...(d.data() as Omit<CommunityPost, 'id'>), id: d.id }))
        .sort((a, b) => getMillis(b.createdAt) - getMillis(a.createdAt));
      setPosts(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load community posts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  const loadReplies = useCallback(async (postId: string) => {
    try {
      const snap = await getDocs(
        query(collection(db, 'communityPosts', postId, 'replies'), limit(80))
      );
      const list = snap.docs
        .map((d) => ({ ...(d.data() as Omit<CommunityReply, 'id'>), id: d.id }))
        .sort((a, b) => getMillis(a.createdAt) - getMillis(b.createdAt));
      setRepliesByPost((prev) => ({ ...prev, [postId]: list }));
    } catch {
      setRepliesByPost((prev) => ({ ...prev, [postId]: [] }));
    }
  }, []);

  const toggleReplies = (postId: string) => {
    if (openRepliesPostId === postId) {
      setOpenRepliesPostId(null);
    } else {
      setOpenRepliesPostId(postId);
      if (!repliesByPost[postId]) {
        void loadReplies(postId);
      }
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = authorName.trim();
    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (!cleanName || cleanBody.length < 4) {
      setError('Please enter your name and a message to post.');
      return;
    }
    setSubmitting(true);
    setError(null);
    const id = makeId('post');
    try {
      const payload = {
        brand: postBrand,
        authorName: cleanName.slice(0, 80),
        authorUid: user?.uid || 'guest',
        authorPhotoUrl: user?.photoURL || '',
        title: cleanTitle.slice(0, 120),
        body: cleanBody.slice(0, 1500),
        helpfulCount: 0,
        replyCount: 0,
        visible: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'communityPosts', id), payload);
      setPosts((prev) => [
        {
          ...payload,
          id,
          createdAt: { seconds: Math.floor(Date.now() / 1000) },
          updatedAt: { seconds: Math.floor(Date.now() / 1000) },
        },
        ...prev,
      ]);
      setTitle('');
      setBody('');
      setComposerOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish post.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleLike = async (post: CommunityPost) => {
    const alreadyLiked = likedPostIds.includes(post.id);
    const delta = alreadyLiked ? -1 : 1;
    const nextLiked = alreadyLiked
      ? likedPostIds.filter((id) => id !== post.id)
      : [...likedPostIds, post.id];
    setLikedPostIds(nextLiked);
    try {
      localStorage.setItem(LIKED_POSTS_KEY, JSON.stringify(nextLiked));
    } catch {
      // ignore
    }
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id ? { ...p, helpfulCount: Math.max(0, (p.helpfulCount || 0) + delta) } : p
      )
    );
    try {
      await updateDoc(doc(db, 'communityPosts', post.id), {
        helpfulCount: increment(delta),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // rollback on failure
      setLikedPostIds(likedPostIds);
      setPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, helpfulCount: post.helpfulCount } : p))
      );
    }
  };

  const handleSubmitReply = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const cleanName = replyName.trim();
    const cleanBody = replyBody.trim();
    if (!cleanName || cleanBody.length < 2) return;
    setReplyBusy(true);
    const replyId = makeId('reply');
    try {
      const payload = {
        postId,
        authorName: cleanName.slice(0, 80),
        authorUid: user?.uid || 'guest',
        authorPhotoUrl: user?.photoURL || '',
        body: cleanBody.slice(0, 1000),
        isAdminReply: isAdmin,
        createdAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'communityPosts', postId, 'replies', replyId), payload);
      await updateDoc(doc(db, 'communityPosts', postId), {
        replyCount: increment(1),
        updatedAt: serverTimestamp(),
      }).catch(() => undefined);
      setRepliesByPost((prev) => ({
        ...prev,
        [postId]: [
          ...(prev[postId] ?? []),
          { ...payload, id: replyId, createdAt: { seconds: Math.floor(Date.now() / 1000) } },
        ],
      }));
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, replyCount: (p.replyCount || 0) + 1 } : p))
      );
      setReplyBody('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to post reply.');
    } finally {
      setReplyBusy(false);
    }
  };

  const visiblePosts = useMemo(
    () => (brandFilter === 'all' ? posts : posts.filter((p) => p.brand === brandFilter)),
    [posts, brandFilter]
  );

  return (
    <div className="min-h-screen bg-[#090809] text-zinc-100 flex flex-col">
      <BrandHeader mode="community" />

      <main className="max-w-[1040px] w-full mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-10 flex-1">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-800/80 pb-8">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#c9a24d]">
              Three Doors Collective
            </p>
            <h1 className="font-luxury text-4xl sm:text-5xl text-white leading-tight text-balance">
              Community Journal
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Share styling notes, sizing feedback, skincare rituals, and ride stories directly with other customers across Hell Bound, Glasskin Nepal, and Draken Studio.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setComposerOpen((v) => !v)}
            className="px-6 py-3 bg-[#c9a24d] hover:bg-[#d8b463] text-[#090807] text-xs font-bold uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0"
          >
            {composerOpen ? 'Close Composer' : 'Start Discussion'}
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-6 border-b border-zinc-800/60 pb-3 text-xs uppercase tracking-[0.16em]">
          {(
            [
              { id: 'all', label: 'All Houses' },
              { id: 'hellbound', label: 'Hell Bound' },
              { id: 'glasskin', label: 'Glasskin Nepal' },
              { id: 'draken', label: 'Draken Studio' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBrandFilter(tab.id)}
              className={`pb-2 transition-colors whitespace-nowrap shrink-0 border-b ${
                brandFilter === tab.id
                  ? 'border-[#c9a24d] text-[#f3ebd7]'
                  : 'border-transparent text-zinc-500 hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-4 border border-red-800/70 bg-red-950/30 text-red-200 text-xs">
            {error}
          </div>
        )}

        {/* Composer */}
        {composerOpen && (
          <form
            onSubmit={handleCreatePost}
            className="p-6 sm:p-8 bg-[#110f12] border border-zinc-800 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-luxury text-2xl text-white">New Community Post</h2>
              {!user && (
                <button
                  type="button"
                  onClick={() => setAccountOpen(true)}
                  className="text-xs text-[#c9a24d] underline underline-offset-4 hover:opacity-80"
                >
                  Sign in with Google for avatar
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1.5 text-xs">
                <span className="text-zinc-400 uppercase tracking-[0.14em]">Your Name</span>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  maxLength={80}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 bg-black/50 border border-zinc-700 text-sm text-white focus:outline-none focus:border-[#c9a24d]"
                />
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="text-zinc-400 uppercase tracking-[0.14em]">Brand Topic</span>
                <select
                  value={postBrand}
                  onChange={(e) => setPostBrand(e.target.value as BrandId)}
                  className="w-full px-3.5 py-2.5 bg-black/50 border border-zinc-700 text-sm text-white focus:outline-none focus:border-[#c9a24d]"
                >
                  <option value="hellbound">Hell Bound Merchandise</option>
                  <option value="glasskin">Glasskin Nepal</option>
                  <option value="draken">Draken Studio</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1.5 text-xs">
              <span className="text-zinc-400 uppercase tracking-[0.14em]">Headline (Optional)</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                placeholder="e.g. Sizing question on Dragon Hoodie"
                className="w-full px-3.5 py-2.5 bg-black/50 border border-zinc-700 text-sm text-white focus:outline-none focus:border-[#c9a24d]"
              />
            </label>

            <label className="block space-y-1.5 text-xs">
              <span className="text-zinc-400 uppercase tracking-[0.14em]">Message</span>
              <textarea
                required
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={1500}
                placeholder="Share a comment, fit question, or experience..."
                className="w-full px-3.5 py-2.5 bg-black/50 border border-zinc-700 text-sm text-white focus:outline-none focus:border-[#c9a24d]"
              />
            </label>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 bg-[#c9a24d] hover:bg-[#d8b463] text-[#090807] text-xs font-bold uppercase tracking-[0.18em] disabled:opacity-50"
              >
                {submitting ? 'Publishing...' : 'Publish Post'}
              </button>
            </div>
          </form>
        )}

        {/* Feed */}
        {loading ? (
          <div className="py-16 text-center text-sm text-zinc-500">Loading community discussions...</div>
        ) : visiblePosts.length === 0 ? (
          <div className="p-12 border border-zinc-800/80 bg-[#0e0d10] text-center space-y-3">
            <p className="font-luxury text-2xl text-white">No community posts yet</p>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              Start the conversation with a genuine question, fit note, or styling reflection.
            </p>
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="mt-2 px-6 py-2.5 border border-[#c9a24d]/60 text-[#c9a24d] hover:bg-[#c9a24d] hover:text-[#090807] text-xs uppercase tracking-[0.16em] transition-colors"
            >
              Write the First Post
            </button>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/70 border-t border-b border-zinc-800/70">
            {visiblePosts.map((post) => {
              const liked = likedPostIds.includes(post.id);
              const replies = repliesByPost[post.id] ?? [];
              const repliesOpen = openRepliesPostId === post.id;
              const initials = post.authorName.trim().slice(0, 2).toUpperCase();

              return (
                <article key={post.id} className="py-8 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      {post.authorPhotoUrl ? (
                        <img
                          src={post.authorPhotoUrl}
                          alt={post.authorName}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border border-zinc-700 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center text-xs font-semibold text-[#c9a24d] shrink-0">
                          {initials}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-white">{post.authorName}</span>
                          <span className="text-zinc-600" aria-hidden="true">·</span>
                          <span className="text-[#c9a24d]">{BRAND_LABEL[post.brand]}</span>
                        </div>
                        <p className="text-[11px] text-zinc-500 mt-0.5 tabular-nums">
                          {formatDate(post.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 pl-0 sm:pl-[54px]">
                    {post.title && (
                      <h3 className="text-base sm:text-lg font-medium text-white">{post.title}</h3>
                    )}
                    <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line max-w-3xl">
                      {post.body}
                    </p>

                    <div className="flex items-center gap-6 pt-3 text-xs">
                      <button
                        type="button"
                        onClick={() => void handleToggleLike(post)}
                        className={`inline-flex items-center gap-1.5 transition-colors tabular-nums ${
                          liked ? 'text-[#c9a24d]' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
                        <span>Helpful ({post.helpfulCount || 0})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleReplies(post.id)}
                        className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-white transition-colors tabular-nums"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>
                          {repliesOpen ? 'Hide Replies' : `Replies (${post.replyCount || 0})`}
                        </span>
                      </button>
                    </div>

                    {repliesOpen && (
                      <div className="pt-5 space-y-4">
                        {replies.length === 0 ? (
                          <p className="text-xs text-zinc-500">No replies yet. Be the first to respond.</p>
                        ) : (
                          <div className="space-y-3 border-t border-zinc-800/70 pt-4">
                            {replies.map((reply) => (
                              <div key={reply.id} className="p-3.5 bg-zinc-950/70 border border-zinc-800/60 space-y-1">
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <div className="flex items-center gap-2">
                                    <span className="font-semibold text-zinc-100">
                                      {reply.authorName}
                                    </span>
                                    {reply.isAdminReply && (
                                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#c9a24d]">
                                        Studio Team
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[11px] text-zinc-500 tabular-nums">
                                    {formatDate(reply.createdAt)}
                                  </span>
                                </div>
                                <p className="text-xs text-zinc-300 leading-relaxed">{reply.body}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        <form
                          onSubmit={(e) => void handleSubmitReply(e, post.id)}
                          className="flex flex-col sm:flex-row gap-2.5 pt-1"
                        >
                          <input
                            type="text"
                            required
                            value={replyName}
                            onChange={(e) => setReplyName(e.target.value)}
                            maxLength={80}
                            placeholder="Your name"
                            className="sm:w-44 px-3 py-2 bg-black/50 border border-zinc-700 text-xs text-white focus:outline-none focus:border-[#c9a24d]"
                          />
                          <input
                            type="text"
                            required
                            value={replyBody}
                            onChange={(e) => setReplyBody(e.target.value)}
                            maxLength={1000}
                            placeholder="Write a reply..."
                            className="flex-1 px-3 py-2 bg-black/50 border border-zinc-700 text-xs text-white focus:outline-none focus:border-[#c9a24d]"
                          />
                          <button
                            type="submit"
                            disabled={replyBusy}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-50"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Reply</span>
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
