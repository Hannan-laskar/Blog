import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCreatePost } from '../features/posts/hooks.js';
import PostEditor from '../features/posts/PostEditor.jsx';
import { useUnsavedChangesWarning } from '../hooks/useUnsavedChangesWarning.js';

function CreatePostPage() {
  const navigate = useNavigate();
  const createPost = useCreatePost();
  const [dirty, setDirty] = useState(false);
  // Set right before navigating away after a save, so that isn't blocked
  const saved = useRef(false);
  useUnsavedChangesWarning(() => dirty && !saved.current);

  const handleSubmit = async (data) => {
    // Errors propagate to PostEditor, which shows them on the form
    const post = await createPost.mutateAsync(data);
    saved.current = true;
    if (post.status === 'published') {
      toast.success('Post published!');
      navigate(`/posts/${post.slug}`);
    } else {
      toast.success('Draft saved');
      navigate('/dashboard');
    }
  };

  return (
    <section className="mx-auto max-w-3xl">
      <h1 className="mb-8 text-3xl">New post</h1>
      <PostEditor
        onSubmit={handleSubmit}
        isSubmitting={createPost.isPending}
        onDirtyChange={setDirty}
      />
    </section>
  );
}

export default CreatePostPage;
