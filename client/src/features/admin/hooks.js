import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as adminApi from '../../api/admin.api.js';

/** Query keys: everything in the admin panel starts with 'admin' */
export const adminKeys = {
  all: ['admin'],
  stats: ['admin', 'stats'],
  usersAll: ['admin', 'users'],
  users: (params = {}) => ['admin', 'users', params],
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
