import PostFeed from '../features/posts/PostFeed.jsx';

function HomePage() {
  return (
    <section>
      <header className="mb-8">
        <h1 className="text-3xl">Latest posts</h1>
        <p className="mt-2 text-gray-600">Stories, ideas and guides from our writers.</p>
      </header>

      <PostFeed emptyMessage="No posts have been published yet. Check back soon!" />
    </section>
  );
}

export default HomePage;
