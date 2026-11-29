# 07 — Frontend Plan

## Routes

| Path | Page | Access |
|------|------|--------|
| `/` | HomePage — latest posts feed | Public |
| `/posts/:slug` | PostDetailPage — post + comments | Public |
| `/category/:slug` | CategoryPage — posts in category | Public |
| `/tag/:tag` | TagPage — posts with tag | Public |
| `/search?q=` | SearchPage | Public |
| `/authors/:id` | ProfilePage — public author profile | Public |
| `/login` | LoginPage | Guests only |
| `/register` | RegisterPage | Guests only |
| `/dashboard` | DashboardPage — my posts (drafts + published) | Logged in |
| `/posts/new` | CreatePostPage | Logged in |
| `/posts/:id/edit` | EditPostPage | Owner/admin |
| `/settings` | SettingsPage — edit profile, change password | Logged in |
| `/bookmarks` | BookmarksPage (stretch) | Logged in |
| `/admin` | AdminDashboard (stretch) | Admin |
| `/admin/users`, `/admin/posts`, `/admin/categories` | Admin management | Admin |
| `*` | NotFoundPage | Public |

### Router setup

```jsx
<Routes>
  <Route element={<Layout />}>
    <Route path="/" element={<HomePage />} />
    <Route path="/posts/:slug" element={<PostDetailPage />} />
    <Route path="/category/:slug" element={<CategoryPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />

    <Route element={<ProtectedRoute />}>
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/posts/new" element={<CreatePostPage />} />
      <Route path="/posts/:id/edit" element={<EditPostPage />} />
      <Route path="/settings" element={<SettingsPage />} />
    </Route>

    <Route element={<AdminRoute />}>
      <Route path="/admin/*" element={<AdminDashboard />} />
    </Route>

    <Route path="*" element={<NotFoundPage />} />
  </Route>
</Routes>
```

> Note `/posts/new` must be declared so it isn't captured by `/posts/:slug` — React Router v6+ ranks static segments higher, so this works automatically.

## Page Wireframes

### Home
```
┌──────────────────────────────────────────────┐
│ Logo   Home  Categories▾   [Search]   Login  │
├──────────────────────────────────────────────┤
│  Featured post (large card)                   │
├──────────────────────────────┬───────────────┤
│  PostCard                    │ Categories    │
│  PostCard                    │ Popular tags  │
│  PostCard                    │ Recent posts  │
│  « 1 2 3 »                   │               │
└──────────────────────────────┴───────────────┘
```

### Post Detail
```
┌──────────────────────────────────────────────┐
│ Cover image                                   │
│ Title                                         │
│ Avatar Author · Date · 5 min read · Category  │
│ ─────────────────────────────────────         │
│ Content (rendered Markdown / HTML)            │
│ #tag #tag                                     │
│ ♥ 12   🔖 Bookmark   [Edit] [Delete] (owner)  │
│ ─────────────────────────────────────         │
│ Comments (8)                                  │
│ [ Write a comment...        ] [Post]          │
│ Comment item                                  │
└──────────────────────────────────────────────┘
```

### Create / Edit Post
```
┌──────────────────────────────────────────────┐
│ Title [______________________________]        │
│ Cover image [Upload]  (preview)               │
│ Category [Select ▾]   Tags [react, js]        │
│ ┌──────────────────────────────────────────┐ │
│ │ Editor (Write | Preview tabs)            │ │
│ └──────────────────────────────────────────┘ │
│              [Save Draft]  [Publish]          │
└──────────────────────────────────────────────┘
```

### Dashboard
```
Tabs: All | Published | Drafts             [+ New Post]
┌─────────────────────────────────────────────────────┐
│ Title           Status     Date      Views  Actions │
│ My first post   Published  Jan 5     120    ✎ 🗑    │
│ Draft idea      Draft      Jan 9     —      ✎ 🗑    │
└─────────────────────────────────────────────────────┘
```

## Key Components

| Component | Props / Responsibility |
|-----------|-----------------------|
| `Navbar` | Links; shows Login/Register or avatar dropdown (Dashboard, Settings, Logout) |
| `PostCard` | `post` — cover, title, excerpt, author, date, reading time |
| `PostList` | `posts`, `isLoading` — grid of cards, skeletons while loading |
| `PostEditor` | `initialValues`, `onSubmit` — reused by Create and Edit pages |
| `MarkdownRenderer` | `content` — renders post body safely |
| `CommentList` / `CommentItem` / `CommentForm` | Comments section |
| `Pagination` | `page`, `totalPages`, `onPageChange` |
| `ImageUpload` | Uploads file, returns URL, shows preview |
| `TagInput` | Add/remove tags as chips |
| `ProtectedRoute` | Redirects to `/login` if not authenticated (remember where they came from) |
| `AdminRoute` | Redirects if `user.role !== 'admin'` |
| `ConfirmDialog` | "Are you sure you want to delete?" |
| `EmptyState` / `ErrorState` / `Spinner` | Consistent feedback states |

## State Management

| State type | Where it lives |
|-----------|----------------|
| Logged-in user | `AuthContext` (calls `/api/auth/me` on load) |
| Server data (posts, comments, categories) | **React Query** |
| Form state | **React Hook Form** |
| URL state (page, filters, search) | `useSearchParams` — so links are shareable |
| UI state (modals, tabs) | Local `useState` |

### AuthContext sketch

```jsx
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me')
      .then((res) => setUser(res.data.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (creds) => {
    const res = await api.post('/auth/login', creds);
    setUser(res.data.data);
  };

  const logout = async () => {
    await api.post('/auth/logout');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
```

> Don't render protected routes until `loading` is false — otherwise users get bounced to `/login` on page refresh.

### React Query hooks

```js
// features/posts/usePosts.js
export const usePosts = (params) =>
  useQuery({
    queryKey: ['posts', params],
    queryFn: () => postsApi.getPosts(params),
    placeholderData: keepPreviousData,   // smooth pagination
  });

export const useCreatePost = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: postsApi.createPost,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['posts'] }),
  });
};
```

## UX Details to Practice

- Loading skeletons instead of blank screens
- Toast notifications on success/error
- Disable submit buttons while a request is in flight
- Confirm before deleting
- Warn before leaving the editor with unsaved changes
- Debounce search input (300 ms)
- Optimistic UI for likes
- Show form field errors next to inputs (from both client and server validation)
- Accessible forms: labels, focus states, keyboard navigation
- Responsive: single column on mobile, sidebar on desktop
