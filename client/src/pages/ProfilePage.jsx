import { Link, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import { useAuth } from '../hooks/useAuth.js';
import { useUserProfile } from '../features/users/hooks.js';
import PostFeed from '../features/posts/PostFeed.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Button from '../components/ui/Button.jsx';
import { getErrorMessage } from '../api/axios.js';

function AuthorNotFound() {
  return (
    <section className="py-16 text-center">
      <h1 className="text-2xl">Author not found</h1>
      <p className="mt-2 text-gray-600">This account doesn&apos;t exist or is no longer active.</p>
      <Link to="/" className="mt-6 inline-block font-medium">
        ← Back to home
      </Link>
    </section>
  );
}

// Same shape as the real header while the profile loads
function ProfileHeaderSkeleton() {
  return (
    <div className="flex animate-pulse items-center gap-5" aria-hidden="true">
      <div className="h-16 w-16 rounded-full bg-gray-200" />
      <div className="flex-1 space-y-3">
        <div className="h-7 w-48 rounded bg-gray-200" />
        <div className="h-4 w-64 rounded bg-gray-200" />
      </div>
    </div>
  );
}

/** /authors/:id: a user's public profile and their published posts. */
function ProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: profile, isPending, isError, error, refetch } = useUserProfile(id);

  if (isError) {
    if (error.response?.status === 404) return <AuthorNotFound />;
    return (
      <div role="alert" className="mx-auto max-w-md py-16 text-center">
        <p className="text-red-800">Couldn&apos;t load this profile: {getErrorMessage(error)}</p>
        <Button variant="secondary" className="mt-4" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  const isMe = user?._id === id;

  return (
    <section>
      <header className="mb-10 rounded-xl bg-white p-6 ring-1 ring-gray-200 sm:p-8">
        {isPending ? (
          <ProfileHeaderSkeleton />
        ) : (
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <Avatar user={profile} size="lg" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-3xl break-words">{profile.name}</h1>
                {isMe && (
                  <Link
                    to="/settings"
                    className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-gray-900 ring-1 ring-gray-300 ring-inset hover:bg-gray-50 hover:text-gray-900"
                  >
                    Edit profile
                  </Link>
                )}
              </div>
              {profile.bio && (
                <p className="mt-2 whitespace-pre-line break-words text-gray-600">{profile.bio}</p>
              )}
              <p className="mt-3 text-sm text-gray-500">
                Joined{' '}
                <time dateTime={profile.createdAt}>
                  {format(new Date(profile.createdAt), 'MMM yyyy')}
                </time>
                {' · '}
                {profile.postCount} {profile.postCount === 1 ? 'post' : 'posts'}
              </p>
            </div>
          </div>
        )}
      </header>

      {/* Only once the profile has loaded: for an unknown author the page
          shows "Author not found" instead, without a posts request */}
      {profile && (
        <>
          <h2 className="mb-6 text-xl">Posts</h2>
          <PostFeed
            filters={{ author: id }}
            emptyMessage={isMe ? "You haven't published any posts yet." : 'No published posts yet.'}
          />
        </>
      )}
    </section>
  );
}

export default ProfilePage;
