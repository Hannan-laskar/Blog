import { useParams } from 'react-router-dom';
import PostFeed from '../features/posts/PostFeed.jsx';

/** /tag/:tag: the published posts with one tag. */
function TagPage() {
  // Tags are stored lowercase without "#", so /tag/React shows #react
  const tag = useParams().tag.replace(/^#/, '').toLowerCase();

  return (
    <section>
      <header className="mb-8">
        <p className="text-sm font-medium tracking-wide text-brand-700 uppercase">Tag</p>
        <h1 className="mt-1 text-3xl break-words">#{tag}</h1>
      </header>

      <PostFeed filters={{ tag }} emptyMessage={`No posts tagged #${tag} yet.`} />
    </section>
  );
}

export default TagPage;
