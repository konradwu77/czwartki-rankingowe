import { useState, useEffect } from 'react';
import { userService } from '../services/api';
import '../styles/Profile.css';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('profile');

  // Profile form
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await userService.getProfile();
      setUser(response.data);
      setNickname(response.data.nickname || '');
      setEmail(response.data.email || '');
    } catch (error) {
      setMessage('❌ Błąd podczas ładowania profilu');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!nickname && !email) {
      setMessage('⚠️ Uzupełnij przynajmniej jedno pole');
      return;
    }

    try {
      setSavingProfile(true);
      const response = await userService.updateProfile({
        nickname: nickname || null,
        email: email || null,
      });
      setUser(response.data);
      setMessage('✅ Profil zaktualizowany!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(`❌ ${error.response?.data?.error || 'Błąd'}`);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage('⚠️ Uzupełnij wszystkie pola');
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage('❌ Nowe hasła się nie zgadzają');
      return;
    }

    try {
      setSavingPassword(true);
      await userService.changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setMessage('✅ Hasło zmienione!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(`❌ ${error.response?.data?.error || 'Błąd'}`);
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return <div className="profile-page"><p>Ładowanie...</p></div>;
  }

  if (!user) {
    return <div className="profile-page"><p>Nie udało się załadować profilu</p></div>;
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar">
            {(user.nickname || user.username).charAt(0).toUpperCase()}
          </div>
          <div>
            <h1>{user.nickname || user.username}</h1>
            <p className="username">@{user.username}</p>
            <p className="role">
              {user.role === 'admin' ? '🛡️ Administrator' : '🤺 Zawodnik'}
            </p>
          </div>
        </div>

        {message && (
          <div className={`message ${message.includes('✅') ? 'success' : 'error'}`}>
            {message}
          </div>
        )}

        <div className="profile-tabs">
          <button
            className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Dane profilu
          </button>
          <button
            className={`tab-btn ${activeTab === 'password' ? 'active' : ''}`}
            onClick={() => setActiveTab('password')}
          >
            Hasło
          </button>
        </div>

        <div className="profile-content">
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="profile-form">
              <h2>Edytuj profil</h2>

              <div className="form-group">
                <label htmlFor="username">Nazwa użytkownika</label>
                <input
                  type="text"
                  id="username"
                  value={user.username}
                  disabled
                  className="disabled-input"
                />
                <small>Nie można zmienić nazwy użytkownika</small>
              </div>

              <div className="form-group">
                <label htmlFor="nickname">Pseudonim (opcjonalnie)</label>
                <input
                  type="text"
                  id="nickname"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Twój pseudonim w rankingu"
                  maxLength="100"
                />
                <small>
                  Zostanie wyświetlony zamiast nazwy użytkownika{' '}
                  {nickname ? `✓ "${nickname}"` : '(brak)'}
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="twój@email.com"
                />
                <small>Używany do resetowania hasła</small>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="btn-primary"
              >
                {savingProfile ? 'Zapisuję...' : 'Zapisz zmiany'}
              </button>
            </form>
          )}

          {activeTab === 'password' && (
            <form onSubmit={handleChangePassword} className="profile-form">
              <h2>Zmień hasło</h2>

              <div className="form-group">
                <label htmlFor="currentPassword">Aktualne hasło</label>
                <input
                  type="password"
                  id="currentPassword"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Wpisz aktualne hasło"
                />
              </div>

              <div className="form-group">
                <label htmlFor="newPassword">Nowe hasło</label>
                <input
                  type="password"
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 znaków"
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword">Potwierdź nowe hasło</label>
                <input
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Powtórz nowe hasło"
                />
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="btn-primary"
              >
                {savingPassword ? 'Zmieniam...' : 'Zmień hasło'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
