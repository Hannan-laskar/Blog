import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { usePost, useUpdatePost } from '../features/posts/hooks.js';
import PostEditor from '../features/posts/PostEditor.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useUnsavedChangesWarning } from '../hooks/useUnsavedChangesWarning.js';
import PageSpinner from '../components/ui/PageSpinner.jsx';
import Button from '../components/ui/Button.jsx';
import { getErrorMessage } from '../api/axios.js';

function Message({ title, children }) {
  return (
    <section className="py-16 text-center">
      <h1 className="text-2xl">{title}</h1>
      <p className="mt-2 text-gray-600">{children}</p>
      <Link to="/dashboard" className="mt-6 inline-block font-medium">
        ← Back to dashboard
      </Link>
    </section>
  );
}

function EditPostPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: post, isPending, isError, error, refetch } = usePost(slug);
  const updatePost = useUpdatePost();
  const [dirty, setDirty] = useState(false);
  const saved = useRef(false);
  useUnsavedChangesWarning(() => dirty && !saved.current);

  if (isPending) return <PageSpinner />;

  if (isError) {
    if (error.response?.status === 404) {
      return (
        <Message title="Post not found">It may have been deleted, or the link is wrong.</Message>
      );
    }
    return (
      <div role="alert" className="mx-auto max-w-md py-16 text-center">
        <p className="text-red-800">Couldn&apos;t load this post: {getErrorMessage(error)}</p>
        <Button variant="secondary" className="mt-4" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  // An admin can open anyone's published post here; the API makes the final call
  const canEdit = user.role === 'admin' || post.author?._id === user._id;
  if (!canEdit) {
    return <Message title="Not your post">You can only edit posts you wrote.</Message>;
  }

  const handleSubmit = async (data) => {
    const updated = await updatePost.mutateAsync({ id: post._id, data });
    saved.current = true;
    toast.success(updated.status === 'published' ? 'Post updated' : 'Saved as draft');
    // The slug changes when the title does, so use the new one
    navigate(`/posts/${updated.slug}`);
  };

  return (
    <section className="mx-auto max-w-3xl">
      <h1 className="mb-8 text-3xl">Edit post</h1>
      <PostEditor
        // A fresh form if a different post is opened in the same page
        key={post._id}
        initialValues={post}
        onSubmit={handleSubmit}
        isSubmitting={updatePost.isPending}
        onDirtyChange={setDirty}
      />
    </section>
  );
}

export default EditPostPage;
