import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Links to other sites open in a new tab. rel: the new page can't control
// this one (noopener), gets no referrer, and search engines don't treat
// links in user content as endorsements (nofollow, ugc).
function MarkdownLink({ href = '', children, node: _node, ...props }) {
  const external = /^https?:\/\//i.test(href);
  return (
    <a
      href={href}
      {...(external && { target: '_blank', rel: 'noopener noreferrer nofollow ugc' })}
      {...props}
    >
      {children}
    </a>
  );
}

function MarkdownImage({ alt = '', node: _node, ...props }) {
  return <img alt={alt} loading="lazy" {...props} />;
}

// Wide tables scroll sideways instead of stretching the page on phones
function MarkdownTable({ node: _node, ...props }) {
  return (
    <div className="overflow-x-auto">
      <table {...props} />
    </div>
  );
}

const COMPONENTS = { a: MarkdownLink, img: MarkdownImage, table: MarkdownTable };
const REMARK_PLUGINS = [remarkGfm];

/**
 * Renders a post's Markdown with typography styles. GitHub-flavoured
 * Markdown is supported: tables, task lists, ~~strikethrough~~, autolinks.
 *
 * Safe for user content: raw HTML in the Markdown is shown as text, never
 * run, and react-markdown drops unsafe URLs such as javascript:.
 */
function MarkdownRenderer({ content = '', className = '' }) {
  return (
    <div
      className={`prose prose-gray max-w-none prose-a:text-brand-600 hover:prose-a:text-brand-700 prose-pre:overflow-x-auto prose-img:rounded-lg ${className}`}
    >
      <Markdown remarkPlugins={REMARK_PLUGINS} components={COMPONENTS}>
        {content}
      </Markdown>
    </div>
  );
}

export default MarkdownRenderer;
