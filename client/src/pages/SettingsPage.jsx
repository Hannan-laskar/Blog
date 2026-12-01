import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import ProfileForm from '../features/users/ProfileForm.jsx';
import ChangePasswordForm from '../features/users/ChangePasswordForm.jsx';

// A titled card for each group of settings
function SettingsSection({ id, title, description, children }) {
  return (
    <section aria-labelledby={id} className="rounded-xl bg-white p-6 ring-1 ring-gray-200 sm:p-8">
      <h2 id={id} className="text-xl">
        {title}
      </h2>
      <p className="mt-1 mb-6 text-sm text-gray-600">{description}</p>
      {children}
    </section>
  );
}

/** /settings (logged in only): edit your profile and change your password. */
function SettingsPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-3xl">Settings</h1>
        <Link to={`/authors/${user._id}`} className="text-sm font-medium">
          View your profile →
        </Link>
      </header>

      <SettingsSection
        id="settings-profile"
        title="Profile"
        description="How you appear on your profile, posts and comments."
      >
        <ProfileForm />
      </SettingsSection>

      <SettingsSection
        id="settings-password"
        title="Change password"
        description="You'll stay logged in on this device."
      >
        <ChangePasswordForm />
      </SettingsSection>
    </div>
  );
}

export default SettingsPage;
