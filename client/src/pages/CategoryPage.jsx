import { Link, useParams } from 'react-router-dom';
import { useCategories } from '../features/posts/hooks.js';
import PostFeed from '../features/posts/PostFeed.jsx';

function CategoryNotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl">Category not found</h1>
      <p className="mt-2 text-gray-600">There&apos;s no category at this address.</p>
      <Link to="/" className="mt-6 inline-block font-medium">
        ← Back to home
      </Link>
    </div>
  );
}

/** /category/:slug: the published posts in one category. */
function CategoryPage() {
  const { slug } = useParams();
  // The name and description come from the (cached) category list
  const { data: categories, isPending: categoriesPending } = useCategories();
  const category = categories?.find((c) => c.slug === slug.toLowerCase());

  // An unknown slug: the category list says so straight away (when it's
  // loaded); otherwise the posts request answers 404 and PostFeed shows this
  if (categories && !category) return <CategoryNotFound />;

  return (
    <section>
      <header className="mb-8">
        <p className="text-sm font-medium tracking-wide text-brand-700 uppercase">Category</p>
        {category ? (
          <>
            <h1 className="mt-1 text-3xl">{category.name}</h1>
            {category.description && <p className="mt-2 text-gray-600">{category.description}</p>}
          </>
        ) : categoriesPending ? (
          // Categories still loading: hold the heading's space
          <div className="mt-2 h-9 w-48 animate-pulse rounded bg-gray-200" aria-hidden="true" />
        ) : (
          // The category list failed to load: the slug is the best name we have
          <h1 className="mt-1 text-3xl">{slug}</h1>
        )}
      </header>

      <PostFeed
        filters={{ category: slug }}
        emptyMessage="No posts in this category yet."
        notFound={<CategoryNotFound />}
      />
    </section>
  );
}

export default CategoryPage;
