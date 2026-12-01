import PostFeed from '../features/posts/PostFeed.jsx';
import Sidebar from '../components/layout/Sidebar.jsx';

function HomePage() {
  return (
    <section>
      <header className="mb-8">
        <h1 className="text-3xl">Latest posts</h1>
        <p className="mt-2 text-gray-600">Stories, ideas and guides from our writers.</p>
      </header>

      {/* Sidebar beside the posts on large screens, below them on smaller ones */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div>
          <PostFeed narrow emptyMessage="No posts have been published yet. Check back soon!" />
        </div>
        <Sidebar />
      </div>
    </section>
  );
}

export default HomePage;
