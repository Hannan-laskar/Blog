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
    queryFn: getCategories,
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
 * Likes or unlikes a post, updating the page at once (optimistic UI).
 * mutate(post) with the post shown on the page; `slug` is the detail
 * query's key (the slug in the URL).
 *
 * The heart flips in the cache before the request goes out. If the request
 * fails, the cache is put back and an error toast is shown. When the last
 * pending click on this post settles, the posts are refetched to pick up
 * the server's count (likes from other people included).
 */
export const useToggleLike = (slug) => {
  const queryClient = useQueryClient();
  const queryKey = postKeys.detail(slug);
  const mutationKey = ['toggleLike', slug];

  return useMutation({
    mutationKey,
    mutationFn: (post) => postsApi.toggleLike(post._id),
    onMutate: async () => {
      // A refetch landing now would overwrite the optimistic change
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, (post) =>
        post
          ? {
              ...post,
              isLiked: !post.isLiked,
              likeCount: post.likeCount + (post.isLiked ? -1 : 1),
            }
          : post
      );
      return { previous };
    },
    onError: (err, _post, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error(`Couldn't update your like: ${getErrorMessage(err)}`);
    },
    onSettled: () => {
      // With several quick clicks, refetching after the first would undo
      // the later ones on screen until they finish: wait for the last one.
      // (isMutating still counts the one settling now.)
      if (queryClient.isMutating({ mutationKey }) > 1) return;
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: postKeys.all }),
        queryClient.invalidateQueries({ queryKey: postKeys.myAll }),
      ]);
    },
  });
};
