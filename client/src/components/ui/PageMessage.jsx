import { Link } from 'react-router-dom';

/**
 * A page-sized message (not found, not allowed, ...) with a link back.
 *
 * @example <PageMessage title="Post not found">It may have been deleted.</PageMessage>
 */
function PageMessage({ title, children, linkTo = '/', linkLabel = '← Back to home' }) {
  return (
    <section className="py-16 text-center">
      <h1 className="text-2xl">{title}</h1>
      {children && <p className="mt-2 text-gray-600">{children}</p>}
      <Link to={linkTo} className="mt-6 inline-block font-medium">
        {linkLabel}
      </Link>
    </section>
  );
}

export default PageMessage;
