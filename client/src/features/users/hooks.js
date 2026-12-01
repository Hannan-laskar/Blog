import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as usersApi from '../../api/users.api.js';
import * as authApi from '../../api/auth.api.js';
import { useAuth } from '../../hooks/useAuth.js';

/** Query keys: everything about users starts with 'users' */
export const userKeys = {
  all: ['users'],
  profile: (id) => ['users', 'profile', id],
};

/** A user's public profile. Waits until there is an id. */
export const useUserProfile = (id) =>
  useQuery({
    queryKey: userKeys.profile(id),
    queryFn: () => usersApi.getUserProfile(id),
    enabled: Boolean(id),
  });

/**
 * mutate({ name?, bio?, avatar? }) -> the updated user.
 * Updates the logged-in user in AuthContext straight away (so the navbar
 * shows the new name), and refetches posts, comments and profiles, which
 * show the author's name and avatar.
 */
export const useUpdateProfile = () => {
  const { setUser } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usersApi.updateMe,
    onSuccess: (user) => {
      setUser(user);
      // Keys as strings rather than importing postKeys/commentKeys, which
      // would make these hook files import each other
      return Promise.all(
        ['posts', 'myPosts', 'comments', ...userKeys.all].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] })
        )
      );
    },
  });
};

/** mutate({ currentPassword, newPassword }). A wrong current password is a 401. */
export const useChangePassword = () => useMutation({ mutationFn: authApi.changePassword });
