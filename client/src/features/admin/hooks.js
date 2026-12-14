import { useQuery } from '@tanstack/react-query';
import * as adminApi from '../../api/admin.api.js';

/** Query keys: everything in the admin panel starts with 'admin' */
export const adminKeys = {
  all: ['admin'],
  stats: ['admin', 'stats'],
};

/** Site stats for the overview page */
export const useAdminStats = () =>
  useQuery({ queryKey: adminKeys.stats, queryFn: adminApi.getStats });
