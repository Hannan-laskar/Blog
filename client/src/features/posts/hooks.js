import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as postsApi from '../../api/posts.api.js';
import { getCategories } from '../../api/categories.api.js';
import toast from 'react-hot-toast';
import { userKeys } from '../users/hooks.js';
import { getErrorMessage } from '../../api/axios.js';

/**
 * Query keys in one place. Everything about published posts starts with
 * 'posts' and the user's own list with 'myPosts', so one invalidate call
 * refreshes a whole group.
 */
export const postKeys = {
  all: ['posts'],
  list: (params = {}) => ['posts', 'list', params],
  detail: (slug) => ['posts', 'detail', slug],
  myAll: ['myPosts'],
  mine: (params = {}) => ['myPosts', params],
  bookmarksAll: ['bookmarks'],
  bookmarks: (params = {}) => ['bookmarks', params],
};
export const categoryKeys = { all: ['categories'] };

/** Published posts. Keeps showing the current page while the next loads. */
export const usePosts = (params) =>
  useQuery({
    queryKey: postKeys.list(params),
    queryFn: () => postsApi.getPosts(params),
    placeholderData: keepPreviousData,
  });

/** One post by slug. Waits until there is a slug. */
export const usePost = (slug) =>
  useQuery({
    queryKey: postKeys.detail(slug),
    queryFn: () => postsApi.getPost(slug),
    enabled: Boolean(slug),
  });

/** The logged-in user's posts, drafts included. */
export const useMyPosts = (params) =>
  useQuery({
    queryKey: postKeys.mine(params),
    queryFn: () => postsApi.getMyPosts(params),
    placeholderData: keepPreviousData,
  });

/** Categories rarely change, so they stay fresh for 10 minutes. */
export const useCategories = () =>
  useQuery({
    queryKey: categoryKeys.all,
    // A wrapper, so React Query's context object isn't passed as params
    queryFn: () => getCategories(),
    staleTime: 10 * 60_000,
  });

// After any change to a post, every post list (and cached single post) may be
// out of date, and so may its author's profile. Returning the promise keeps the mutation pending until the
// active lists have refetched.
const useRefreshPosts = () => {
  const queryClient = useQueryClient();
  // `predicate` optionally skips some of the 'posts' queries
  return (predicate) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: postKeys.all, predicate }),
      queryClient.invalidateQueries({ queryKey: postKeys.myAll }),
      // Profiles show a published post count
      queryClient.invalidateQueries({ queryKey: userKeys.all }),
    ]);
};

/** mutate(data) -> the new post */
export const useCreatePost = () => {
  const refresh = useRefreshPosts();
  return useMutation({ mutationFn: postsApi.createPost, onSuccess: () => refresh() });
};

/** mutate({ id, data }) -> the updated post */
export const useUpdatePost = () => {
  const refresh = useRefreshPosts();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => postsApi.updatePost(id, data),
    onSuccess: (updated, { id }) => {
      // A new title gives a new slug. The post's entry under its OLD slug is
      // marked out of date but not refetched: that would 404 and flash
      // "Post not found" on the edit page before it navigates away.
      const isOldSlug = (query) =>
        query.queryKey[1] === 'detail' &&
        query.queryKey[2] !== updated.slug &&
        query.state.data?._id === id;
      return Promise.all([
        refresh((query) => !isOldSlug(query)),
        queryClient.invalidateQueries({ predicate: isOldSlug, refetchType: 'none' }),
      ]);
    },
  });
};

/** mutate(id) */
export const useDeletePost = () => {
  const queryClient = useQueryClient();
  const refresh = useRefreshPosts();
  return useMutation({
    mutationFn: postsApi.deletePost,
    onSuccess: (_data, id) => {
      const isDeletedPost = (query) =>
        query.queryKey[1] === 'detail' && query.state.data?._id === id;
      // The deleted post's own page is marked out of date but NOT refetched:
      // a refetch would 404 and flash "Post not found" on the page that's
      // about to navigate away. Next time it's opened it refetches (-> 404).
      return Promise.all([
        refresh((query) => !isDeletedPost(query)),
        queryClient.invalidateQueries({ predicate: isDeletedPost, refetchType: 'none' }),
      ]);
    },
  });
};

/**
 * A post toggle (like, bookmark) that updates the page at once (optimistic
 * UI). mutate(post) with the post shown on the page; `slug` is the detail
 * query's key (the slug in the URL).
 *
 * `flip(post)` returns the post as it will be after the toggle; it's put in
 * the cache before the request goes out. If the request fails, the cache is
 * put back and an error toast is shown. When the last pending click on this
 * post settles, the post and the lists that show it (like counts, saved
 * posts) are refetched to pick up the server's data. Waiting for the last click matters: with several quick
 * clicks, refetching after the first would undo the later ones on screen
 * until they finish. That includes the other toggles on the same post (a
 * like finishing while a save is still on its way).
 */
// Refetched after likes and saves: the post itself (it's under 'posts'), the
// lists showing like counts, and the saved posts. One set for every toggle,
// because the last toggle on a post refreshes for the others too.
const TOGGLE_REFRESH = [postKeys.all, postKeys.myAll, postKeys.bookmarksAll];

const useOptimisticPostToggle = ({ slug, name, request, flip, errorMessage }) => {
  const queryClient = useQueryClient();
  const queryKey = postKeys.detail(slug);
  // ['postToggle', slug] is shared by every toggle on this post
  const mutationKey = ['postToggle', slug, name];

  return useMutation({
    mutationKey,
    mutationFn: (post) => request(post._id),
    onMutate: async () => {
      // A refetch landing now would overwrite the optimistic change
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, (post) => (post ? flip(post) : post));
      return { previous };
    },
    onError: (err, _post, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error(`${errorMessage}: ${getErrorMessage(err)}`);
    },
    onSettled: () => {
      // Any toggle on this post still running? (isMutating still counts the
      // one settling now.) Then leave the refetch to the last one.
      if (queryClient.isMutating({ mutationKey: ['postToggle', slug] }) > 1) return;
      return Promise.all(
        TOGGLE_REFRESH.map((queryKey) => queryClient.invalidateQueries({ queryKey }))
      );
    },
  });
};

/**
 * Likes or unlikes a post (optimistic). Afterwards every post list is
 * refreshed too, since cards show the like count.
 */
export const useToggleLike = (slug) =>
  useOptimisticPostToggle({
    slug,
    name: 'toggleLike',
    request: postsApi.toggleLike,
    flip: (post) => ({
      ...post,
      isLiked: !post.isLiked,
      likeCount: post.likeCount + (post.isLiked ? -1 : 1),
    }),
    errorMessage: "Couldn't update your like",
  });

/** Saves a post to the user's bookmarks, or removes it (optimistic). */
export const useToggleBookmark = (slug) =>
  useOptimisticPostToggle({
    slug,
    name: 'toggleBookmark',
    request: postsApi.toggleBookmark,
    flip: (post) => ({ ...post, isBookmarked: !post.isBookmarked }),
    errorMessage: "Couldn't update your bookmarks",
  });

/** The logged-in user's saved posts, most recently saved first. */
export const useMyBookmarks = (params) =>
  useQuery({
    queryKey: postKeys.bookmarks(params),
    queryFn: () => postsApi.getMyBookmarks(params),
    placeholderData: keepPreviousData,
  });
