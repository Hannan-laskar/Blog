import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as adminApi from '../../api/admin.api.js';
import { deletePost } from '../../api/posts.api.js';
import { deleteComment } from '../../api/comments.api.js';
import * as categoriesApi from '../../api/categories.api.js';

/** Query keys: everything in the admin panel starts with 'admin' */
export const adminKeys = {
  all: ['admin'],
  stats: ['admin', 'stats'],
  usersAll: ['admin', 'users'],
  users: (params = {}) => ['admin', 'users', params],
  postsAll: ['admin', 'posts'],
  posts: (params = {}) => ['admin', 'posts', params],
  commentsAll: ['admin', 'comments'],
  comments: (params = {}) => ['admin', 'comments', params],
};

/** Site stats for the overview page */
export const useAdminStats = () =>
  useQuery({ queryKey: adminKeys.stats, queryFn: adminApi.getStats });

/** One page of users for the admin users table. Keeps the page shown while the next loads. */
export const useAdminUsers = (params) =>
  useQuery({
    queryKey: adminKeys.users(params),
    queryFn: () => adminApi.getUsers(params),
    placeholderData: keepPreviousData,
  });

// After changing a user: the users table and the overview (newest users,
// totals) may be out of date. `extra` are more query keys to refresh.
const useRefreshAdmin = () => {
  const queryClient = useQueryClient();
  return (extra = []) =>
    Promise.all(
      [adminKeys.usersAll, adminKeys.stats, ...extra].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey })
      )
    );
};

/** mutate({ id, role }) -> the updated user */
export const useUpdateUserRole = () => {
  const refresh = useRefreshAdmin();
  return useMutation({
    mutationFn: ({ id, role }) => adminApi.updateUserRole(id, role),
    onSettled: () => refresh(),
  });
};

/** mutate({ id, isActive }) -> the updated user (isActive false = banned) */
export const useUpdateUserStatus = () => {
  const refresh = useRefreshAdmin();
  return useMutation({
    mutationFn: ({ id, isActive }) => adminApi.updateUserStatus(id, isActive),
    onSettled: () => refresh(),
  });
};

/** mutate(id). Their posts and comments now show "Deleted user", so those refresh too. */
export const useDeleteUser = () => {
  const refresh = useRefreshAdmin();
  return useMutation({
    mutationFn: adminApi.deleteUser,
    onSettled: () => refresh([['posts'], ['myPosts'], ['comments'], ['users']]),
  });
};

/** One page of every post, drafts included */
export const useAdminPosts = (params) =>
  useQuery({
    queryKey: adminKeys.posts(params),
    queryFn: () => adminApi.getAdminPosts(params),
    placeholderData: keepPreviousData,
  });

/** One page of the newest comments, replies included */
export const useAdminComments = (params) =>
  useQuery({
    queryKey: adminKeys.comments(params),
    queryFn: () => adminApi.getAdminComments(params),
    placeholderData: keepPreviousData,
  });

/**
 * mutate(postId): deletes any post (with its comments). The post was
 * everywhere: the site's lists, comments, bookmarks and the admin pages.
 */
export const useAdminDeletePost = () => {
  const refresh = useRefreshAdmin();
  return useMutation({
    mutationFn: deletePost,
    onSettled: () =>
      refresh([
        adminKeys.postsAll,
        adminKeys.commentsAll,
        ['posts'],
        ['myPosts'],
        ['comments'],
        ['bookmarks'],
        ['users'],
      ]),
  });
};

/**
 * mutate(commentId): deletes any comment (a top-level one with its
 * replies). Posts store a comment count, so they refresh too.
 */
export const useAdminDeleteComment = () => {
  const refresh = useRefreshAdmin();
  return useMutation({
    mutationFn: deleteComment,
    onSettled: () =>
      refresh([adminKeys.commentsAll, adminKeys.postsAll, ['posts'], ['myPosts'], ['comments']]),
  });
};

/**
 * Every category with its published post count. Under ['categories'], so
 * invalidating that key refreshes this and the site's own category list
 * (navbar dropdown, sidebar) together.
 */
export const useAdminCategories = () =>
  useQuery({
    queryKey: ['categories', 'withCounts'],
    queryFn: () => categoriesApi.getCategories({ withCounts: true }),
  });

// After a category change: every category list, the overview's total, and
// posts (cards and pages show the category's name and link)
const useRefreshCategories = () => {
  const queryClient = useQueryClient();
  const refresh = useRefreshAdmin();
  return () =>
    Promise.all([
      // refetchType 'all': also the lists not on screen right now (the
      // navbar dropdown loads only when opened), so they never show the old
      // categories first. They're tiny.
      queryClient.invalidateQueries({ queryKey: ['categories'], refetchType: 'all' }),
      refresh([adminKeys.postsAll, ['posts'], ['myPosts']]),
    ]);
};

/** mutate({ name, description? }) -> the new category */
export const useCreateCategory = () => {
  const refresh = useRefreshCategories();
  return useMutation({ mutationFn: categoriesApi.createCategory, onSettled: () => refresh() });
};

/** mutate({ id, data: { name?, description? } }) -> the updated category */
export const useUpdateCategory = () => {
  const refresh = useRefreshCategories();
  return useMutation({
    mutationFn: ({ id, data }) => categoriesApi.updateCategory(id, data),
    onSettled: () => refresh(),
  });
};

/** mutate(id) -> { postsUncategorized } */
export const useDeleteCategory = () => {
  const refresh = useRefreshCategories();
  return useMutation({ mutationFn: categoriesApi.deleteCategory, onSettled: () => refresh() });
};
