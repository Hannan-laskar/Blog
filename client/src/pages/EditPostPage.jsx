import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { usePost, useUpdatePost } from '../features/posts/hooks.js';
import PostEditor from '../features/posts/PostEditor.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useUnsavedChangesWarning } from '../hooks/useUnsavedChangesWarning.js';
import PageSpinner from '../components/ui/PageSpinner.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import PageMessage from '../components/ui/PageMessage.jsx';
import { canManage } from '../utils/permissions.js';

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
        <PageMessage linkTo="/dashboard" linkLabel="← Back to dashboard" title="Post not found">
          It may have been deleted, or the link is wrong.
        </PageMessage>
      );
    }
    return <ErrorState what="this post" error={error} onRetry={refetch} />;
  }

  // An admin can open anyone's published post here; the API makes the final call
  const canEdit = canManage(post, user);
  if (!canEdit) {
    return (
      <PageMessage linkTo="/dashboard" linkLabel="← Back to dashboard" title="Not your post">
        You can only edit posts you wrote.
      </PageMessage>
    );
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
