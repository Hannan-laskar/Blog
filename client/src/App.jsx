import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import ProtectedRoute from './components/routing/ProtectedRoute.jsx';
import GuestRoute from './components/routing/GuestRoute.jsx';
import AdminRoute from './components/routing/AdminRoute.jsx';
import PageSpinner from './components/ui/PageSpinner.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PostDetailPage from './pages/PostDetailPage.jsx';
import CategoryPage from './pages/CategoryPage.jsx';
import TagPage from './pages/TagPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import CreatePostPage from './pages/CreatePostPage.jsx';
import EditPostPage from './pages/EditPostPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import BookmarksPage from './pages/BookmarksPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// The admin panel is loaded only when an admin opens it, so readers never
// download its code (or its chart library)
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'));
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview.jsx'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers.jsx'));
const AdminPosts = lazy(() => import('./pages/admin/AdminPosts.jsx'));
const AdminComments = lazy(() => import('./pages/admin/AdminComments.jsx'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories.jsx'));

function App() {
  return (
    <Routes>
      {/* Every page shares the navbar and footer from Layout */}
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/posts/:slug" element={<PostDetailPage />} />
        <Route path="/category/:slug" element={<CategoryPage />} />
        <Route path="/tag/:tag" element={<TagPage />} />
        <Route path="/authors/:id" element={<ProfilePage />} />
        <Route path="/search" element={<SearchPage />} />

        {/* Logged-out users only */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Logged-in users only */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/posts/new" element={<CreatePostPage />} />
          <Route path="/posts/:slug/edit" element={<EditPostPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/bookmarks" element={<BookmarksPage />} />
        </Route>

        {/* Admins only */}
        <Route element={<AdminRoute />}>
          <Route
            path="/admin"
            element={
              <Suspense fallback={<PageSpinner />}>
                <AdminLayout />
              </Suspense>
            }
          >
            <Route index element={<AdminOverview />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="posts" element={<AdminPosts />} />
            <Route path="comments" element={<AdminComments />} />
            <Route path="categories" element={<AdminCategories />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
