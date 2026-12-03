import { splitHighlight } from '../../utils/searchTerms.js';

/**
 * `text` with the words matching `terms` marked.
 *
 * @example <Highlight text={post.title} terms={['react']} />
 */
function Highlight({ text, terms = [] }) {
  return splitHighlight(text, terms).map((part, i) =>
    part.match ? (
      <mark key={i} className="rounded-sm bg-yellow-100 px-0.5 text-inherit">
        {part.text}
      </mark>
    ) : (
      part.text
    )
  );
}

export default Highlight;
