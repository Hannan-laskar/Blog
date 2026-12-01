import { useQuery } from '@tanstack/react-query';
import * as usersApi from '../../api/users.api.js';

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
