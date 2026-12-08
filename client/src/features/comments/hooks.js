import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as commentsApi from '../../api/comments.api.js';
import { postKeys } from '../posts/hooks.js';

export const COMMENTS_PAGE_SIZE = 10;

/** Query keys: everything about a post's comments starts with ['comments', postId] */
export const commentKeys = {
  all: ['comments'],
  list: (postId) => ['comments', postId],
};

/**
 * A post's comments, newest first, one page at a time for a "Load more"
 * button. Waits until there is a postId.
 *
 * data: { comments, total } with all loaded pages joined together.
 * Also: hasNextPage, fetchNextPage, isFetchingNextPage, ...
 */
export const useComments = (postId) =>
  useInfiniteQuery({
    queryKey: commentKeys.list(postId),
    queryFn: ({ pageParam }) => commentsApi.getComments(postId, pageParam, COMMENTS_PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) =>
      pagination.page < pagination.totalPages ? pagination.page + 1 : undefined,
    enabled: Boolean(postId),
    select: (data) => {
      // Pages are by position, so a comment added by someone else between
      // loading page 1 and page 2 pushes the last comment of page 1 onto
      // page 2 as well. Show each comment once.
      const seen = new Set();
      const comments = data.pages
        .flatMap((page) => page.comments)
        .filter((c) => !seen.has(c._id) && seen.add(c._id));
      return { comments, total: data.pages.at(-1).pagination.total };
    },
  });

// After any change to a post's comments: refetch its comment list, and the
// posts too, since each post stores its commentCount. Only queries on screen
// refetch now; the rest refetch the next time they're shown. Returning the
// promise keeps the mutation pending until the refetches are done, so the
// change is on screen when isPending turns false.
const useRefreshComments = () => {
  const queryClient = useQueryClient();
  return (postId) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: commentKeys.list(postId) }),
      queryClient.invalidateQueries({ queryKey: postKeys.all }),
      queryClient.invalidateQueries({ queryKey: postKeys.myAll }),
    ]);
};

// A 404 means the comment was already deleted (in another tab, or by an
// admin): refresh so it disappears from the list too. The error still
// reaches the caller to show a message.
const refreshIfGone = (refresh, postId) => (err) => {
  if (err.response?.status === 404) refresh(postId);
};

/**
 * mutate({ content, parentComment? }) -> the new comment on post `postId`;
 * with parentComment, a reply to that top-level comment
 */
export const useAddComment = (postId) => {
  const refresh = useRefreshComments();
  return useMutation({
    mutationFn: ({ content, parentComment }) =>
      commentsApi.addComment(postId, content, parentComment),
    onSuccess: () => refresh(postId),
  });
};

/** mutate({ id, content }) -> the updated comment */
export const useUpdateComment = (postId) => {
  const queryClient = useQueryClient();
  const refresh = useRefreshComments();
  return useMutation({
    mutationFn: ({ id, content }) => commentsApi.updateComment(id, content),
    // Editing doesn't change any count, so only the comments need refetching
    onSuccess: () => queryClient.invalidateQueries({ queryKey: commentKeys.list(postId) }),
    onError: refreshIfGone(refresh, postId),
  });
};

/** mutate(id) for a comment on post `postId` */
export const useDeleteComment = (postId) => {
  const refresh = useRefreshComments();
  return useMutation({
    mutationFn: commentsApi.deleteComment,
    onSuccess: () => refresh(postId),
    onError: refreshIfGone(refresh, postId),
  });
};
