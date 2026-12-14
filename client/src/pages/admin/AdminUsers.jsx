import { useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import {
  useAdminUsers,
  useDeleteUser,
  useUpdateUserRole,
  useUpdateUserStatus,
} from '../../features/admin/hooks.js';
import { getErrorMessage } from '../../api/axios.js';
import Avatar from '../../components/ui/Avatar.jsx';
import Button from '../../components/ui/Button.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import { SearchIcon } from '../../components/layout/SearchForm.jsx';

const PAGE_SIZE = 20;
const ROLES = ['user', 'author', 'admin'];
const SELECT =
  'rounded-lg border border-gray-300 bg-white py-1.5 pr-8 pl-3 text-sm text-gray-900 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none disabled:bg-gray-100 disabled:text-gray-500';

function StatusBadge({ active }) {
  return active ? (
    <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
      Active
    </span>
  ) : (
    <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
      Banned
    </span>
  );
}

/** One user in the table, with its own role, ban and delete actions. */
function UserRow({ user, isMe }) {
  const updateRole = useUpdateUserRole();
  const updateStatus = useUpdateUserStatus();
  const deleteUser = useDeleteUser();
  const [confirm, setConfirm] = useState(null); // 'ban' | 'delete' | null

  // While a new role saves, show it (the select is controlled by the
  // server's data, which only changes once the save is done)
  const role = updateRole.isPending ? updateRole.variables.role : user.role;

  const changeRole = (e) => {
    const next = e.target.value;
    updateRole.mutate(
      { id: user._id, role: next },
      {
        onSuccess: () =>
          toast.success(`${user.name} is now ${next === 'admin' ? 'an' : 'a'} ${next}`),
        onError: (err) => toast.error(`Couldn't change the role: ${getErrorMessage(err)}`),
      }
    );
  };

  const setActive = (isActive) =>
    updateStatus.mutate(
      { id: user._id, isActive },
      {
        onSuccess: () => {
          toast.success(isActive ? `${user.name} is unbanned` : `${user.name} is banned`);
          setConfirm(null);
        },
        onError: (err) => {
          toast.error(getErrorMessage(err));
          setConfirm(null);
        },
      }
    );

  const remove = () =>
    deleteUser.mutate(user._id, {
      onSuccess: () => toast.success(`${user.name}'s account was deleted`),
      onError: (err) => {
        toast.error(getErrorMessage(err));
        setConfirm(null);
      },
    });

  const busy = updateStatus.isPending || deleteUser.isPending;

  return (
    <tr className="align-middle">
      <td className="py-3 pr-4 pl-4">
        <div className="flex items-center gap-3">
          <Avatar user={user} size="sm" />
          <div className="min-w-0">
            <Link
              to={`/authors/${user._id}`}
              className="block truncate font-medium text-gray-900 hover:text-brand-600"
            >
              {user.name}
            </Link>
            <p className="truncate text-xs text-gray-500">{user.email}</p>
          </div>
          {isMe && (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">You</span>
          )}
        </div>
      </td>
      <td className="px-4 py-3">
        <select
          value={role}
          onChange={changeRole}
          // An admin can't change their own role (the API refuses too)
          disabled={isMe || updateRole.isPending}
          aria-label={`Role of ${user.name}`}
          title={isMe ? "You can't change your own role" : undefined}
          className={SELECT}
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r[0].toUpperCase() + r.slice(1)}
            </option>
          ))}
        </select>
      </td>
      <td className="px-4 py-3">
        <StatusBadge active={user.isActive} />
      </td>
      <td className="px-4 py-3 text-sm whitespace-nowrap text-gray-600">
        <time dateTime={user.createdAt}>{format(new Date(user.createdAt), 'MMM d, yyyy')}</time>
      </td>
      <td className="px-4 py-3 text-sm text-gray-600 tabular-nums">{user.postCount}</td>
      <td className="py-3 pr-4 pl-4">
        {!isMe && (
          <div className="flex justify-end gap-2">
            {user.isActive ? (
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                onClick={() => setConfirm('ban')}
              >
                Ban
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                loading={updateStatus.isPending}
                disabled={busy}
                onClick={() => setActive(true)}
              >
                Unban
              </Button>
            )}
            <Button variant="danger" size="sm" disabled={busy} onClick={() => setConfirm('delete')}>
              Delete
            </Button>
          </div>
        )}

        <ConfirmDialog
          open={confirm === 'ban'}
          title={`Ban ${user.name}?`}
          message="They'll be logged out and can't log in or use the site until you unban them. Their posts stay visible."
          confirmLabel="Ban"
          loading={updateStatus.isPending}
          onConfirm={() => setActive(false)}
          onCancel={() => setConfirm(null)}
        />
        <ConfirmDialog
          open={confirm === 'delete'}
          title={`Delete ${user.name}'s account?`}
          message={`This can't be undone. Their published posts and comments stay, shown as by "Deleted user". Their drafts are deleted.`}
          confirmLabel="Delete account"
          loading={deleteUser.isPending}
          onConfirm={remove}
          onCancel={() => setConfirm(null)}
        />
      </td>
    </tr>
  );
}

/** /admin/users: search, filter and manage every account. */
function AdminUsers() {
  const { user: me } = useAuth();
  const [text, setText] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const search = useDebounce(text.trim(), 300);

  // A new search goes back to page 1 (done while rendering, so the old page
  // number is never sent with the new search)
  const [lastSearch, setLastSearch] = useState(search);
  if (search !== lastSearch) {
    setLastSearch(search);
    setPage(1);
  }

  const params = {
    ...(search && { search }),
    ...(role && { role }),
    ...(status && { status }),
    page,
    limit: PAGE_SIZE,
  };
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useAdminUsers(params);
  const total = data?.pagination.total ?? 0;
  const filtered = Boolean(search || role || status);

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-3xl">Users</h1>
        {data && (
          <p className="text-sm text-gray-500" aria-live="polite">
            {total.toLocaleString()} {total === 1 ? 'user' : 'users'}
            {filtered && ' found'}
          </p>
        )}
      </header>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search by name or email…"
            aria-label="Search users by name or email"
            maxLength={100}
            className="block w-full rounded-lg border border-gray-300 bg-white py-2 pr-3 pl-9 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
          />
        </div>
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by role"
          className={SELECT}
        >
          <option value="">All roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r[0].toUpperCase() + r.slice(1)}s
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
          className={SELECT}
        >
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="banned">Banned</option>
        </select>
      </div>

      {isError ? (
        <ErrorState what="users" error={error} onRetry={refetch} variant="box" />
      ) : (
        <>
          {/* Scrolls sideways on narrow screens instead of squashing */}
          <div
            className={`overflow-x-auto rounded-xl bg-white ring-1 ring-gray-200 ${isPlaceholderData ? 'opacity-60' : ''}`}
            aria-busy={isPending || isPlaceholderData || undefined}
          >
            <table className="min-w-full divide-y divide-gray-200 text-left">
              <thead className="bg-gray-50 text-xs font-medium tracking-wide text-gray-500 uppercase">
                <tr>
                  <th scope="col" className="py-3 pr-4 pl-4">
                    User
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Role
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Joined
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Posts
                  </th>
                  <th scope="col" className="py-3 pr-4 pl-4">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isPending ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-gray-500">
                      Loading users…
                    </td>
                  </tr>
                ) : data.users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-gray-500">
                      {filtered ? 'No users match these filters.' : 'No users yet.'}
                    </td>
                  </tr>
                ) : (
                  data.users.map((u) => <UserRow key={u._id} user={u} isMe={u._id === me._id} />)
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            totalPages={data?.pagination.totalPages ?? 0}
            onPageChange={setPage}
          />
        </>
      )}
    </section>
  );
}

export default AdminUsers;
