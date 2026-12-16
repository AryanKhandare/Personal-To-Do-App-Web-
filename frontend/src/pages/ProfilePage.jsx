import { useEffect, useState } from 'react';
import { Calendar, Loader2, Lock, Save, UserCheck } from 'lucide-react';
import PasswordInput from '../components/PasswordInput';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage } from '../services/api';
import { changePassword, fetchProfile, updateProfile } from '../services/profileService';
import { formatDisplayDate, getInitials } from '../utils/dateUtils';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      try {
        const data = await fetchProfile();
        if (active && data.user) {
          setName(data.user.name);
          setEmail(data.user.email);
          updateUser(data.user);
        }
      } catch {
        // Fallback to cached auth context user if fetch fails.
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [updateUser]);

  function validateProfile() {
    const errors = {};
    if (!name.trim()) {
      errors.name = 'Name is required.';
    } else if (name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }

    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    setProfileErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    if (!validateProfile()) return;

    setSavingProfile(true);
    try {
      const data = await updateProfile({
        name: name.trim(),
        email: email.trim(),
      });
      updateUser(data.user);
      toast.success('Profile details updated.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  }

  function validatePasswordForm() {
    const errors = {};
    if (!currentPassword) {
      errors.currentPassword = 'Current password is required.';
    }
    if (!newPassword) {
      errors.newPassword = 'New password is required.';
    } else if (newPassword.length < 6) {
      errors.newPassword = 'New password must be at least 6 characters.';
    }
    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password.';
    } else if (confirmPassword !== newPassword) {
      errors.confirmPassword = 'New passwords do not match.';
    }
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    if (!validatePasswordForm()) return;

    setSavingPassword(true);
    try {
      await changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordErrors({});
      toast.success('Password changed successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to change password.'));
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile &amp; Account Settings</h1>
          <p className="page-subtitle">
            Manage your personal information and keep your account secure.
          </p>
        </div>
      </div>

      <div className="card-panel" style={{ marginBottom: 20 }}>
        <div className="profile-hero" style={{ marginBottom: 0 }}>
          <div className="profile-avatar-lg">{getInitials(user?.name)}</div>
          <div style={{ minWidth: 0 }}>
            <h2 style={{ margin: '0 0 2px 0', fontSize: '1.18rem', fontWeight: 700 }}>
              {user?.name}
            </h2>
            <p style={{ margin: '0 0 6px 0', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              {user?.email}
            </p>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
              }}
            >
              <Calendar size={14} />
              Member since {formatDisplayDate(user?.createdAt)}
            </span>
          </div>
        </div>
      </div>

      <div className="profile-grid">
        <section className="card-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="stat-icon upcoming">
              <UserCheck size={17} />
            </span>
            <div>
              <h2 className="panel-title">Basic Details</h2>
              <p className="panel-subtitle">Update your display name and email address.</p>
            </div>
          </div>

          <form className="panel-form" onSubmit={handleProfileSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="profile-name" className="form-label">
                Full name
              </label>
              <input
                id="profile-name"
                type="text"
                className={`form-input${profileErrors.name ? ' is-invalid' : ''}`}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (profileErrors.name) {
                    setProfileErrors((prev) => ({ ...prev, name: '' }));
                  }
                }}
                disabled={savingProfile}
              />
              {profileErrors.name && <p className="form-error">{profileErrors.name}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="profile-email" className="form-label">
                Email address
              </label>
              <input
                id="profile-email"
                type="email"
                className={`form-input${profileErrors.email ? ' is-invalid' : ''}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (profileErrors.email) {
                    setProfileErrors((prev) => ({ ...prev, email: '' }));
                  }
                }}
                disabled={savingProfile}
              />
              {profileErrors.email && <p className="form-error">{profileErrors.email}</p>}
            </div>

            <div>
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                {savingProfile ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </section>

        <section className="card-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="stat-icon pending">
              <Lock size={17} />
            </span>
            <div>
              <h2 className="panel-title">Change Password</h2>
              <p className="panel-subtitle">Use a strong password of at least 6 characters.</p>
            </div>
          </div>

          <form className="panel-form" onSubmit={handlePasswordSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="current-password" className="form-label">
                Current password
              </label>
              <PasswordInput
                id="current-password"
                name="currentPassword"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  if (passwordErrors.currentPassword) {
                    setPasswordErrors((prev) => ({ ...prev, currentPassword: '' }));
                  }
                }}
                placeholder="Enter current password"
                autoComplete="current-password"
                hasError={Boolean(passwordErrors.currentPassword)}
                disabled={savingPassword}
              />
              {passwordErrors.currentPassword && (
                <p className="form-error">{passwordErrors.currentPassword}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="new-password" className="form-label">
                New password
              </label>
              <PasswordInput
                id="new-password"
                name="newPassword"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (passwordErrors.newPassword) {
                    setPasswordErrors((prev) => ({ ...prev, newPassword: '' }));
                  }
                }}
                placeholder="At least 6 characters"
                autoComplete="new-password"
                hasError={Boolean(passwordErrors.newPassword)}
                disabled={savingPassword}
              />
              {passwordErrors.newPassword && (
                <p className="form-error">{passwordErrors.newPassword}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="confirm-new-password" className="form-label">
                Confirm new password
              </label>
              <PasswordInput
                id="confirm-new-password"
                name="confirmPassword"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (passwordErrors.confirmPassword) {
                    setPasswordErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  }
                }}
                placeholder="Re-enter new password"
                autoComplete="new-password"
                hasError={Boolean(passwordErrors.confirmPassword)}
                disabled={savingPassword}
              />
              {passwordErrors.confirmPassword && (
                <p className="form-error">{passwordErrors.confirmPassword}</p>
              )}
            </div>

            <div>
              <button type="submit" className="btn btn-primary" disabled={savingPassword}>
                {savingPassword && <Loader2 size={16} className="spin" />}
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
