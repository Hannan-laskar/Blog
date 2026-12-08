import { useMyBookmarks } from '../features/posts/hooks.js';
import PostFeed from '../features/posts/PostFeed.jsx';

/** /bookmarks (logged in only): the posts the user saved, newest first. */
function BookmarksPage() {
  return (
    <section>
      <header className="mb-8">
        <h1 className="text-3xl">Bookmarks</h1>
        <p className="mt-2 text-gray-600">Posts you saved to read later.</p>
      </header>

      <PostFeed
        useFeed={useMyBookmarks}
        emptyMessage="You haven't saved any posts yet. Use the Save button on a post to keep it here."
      />
    </section>
  );
}

export default BookmarksPage;
