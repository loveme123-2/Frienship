import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, Mail, Play, User } from 'lucide-react';
import { FriendshipStrings } from '../i18n/strings';
import { AppLanguage, AuthScreen } from '../types';
import { BrandMark, DemoBanner, LanguageToggle } from './Common';

interface AuthViewsProps {
  screen: AuthScreen;
  language: AppLanguage;
  strings: FriendshipStrings;
  firebaseReady: boolean;
  isBusy: boolean;
  externalError: string | null;
  onClearError: () => void;
  onToggleLanguage: () => void;
  onNavigate: (screen: AuthScreen) => void;
  onLogin: (email: string, password: string) => Promise<void>;
  onSignUp: (
    name: string,
    username: string,
    email: string,
    password: string,
    bio: string
  ) => Promise<void>;
  onQuickDemo: () => void;
}

const LiveStatusBanner: React.FC<{ text: string }> = ({ text }) => (
  <div
    className="demo-banner"
    style={{
      background: 'var(--primary-container)',
      color: 'var(--on-primary-container)',
      borderColor: 'rgba(21, 101, 192, 0.25)',
    }}
    role="status"
  >
    <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 1, color: 'var(--primary)' }} />
    <span>{text}</span>
  </div>
);

export const AuthViews: React.FC<AuthViewsProps> = ({
  screen,
  language,
  strings,
  firebaseReady,
  isBusy,
  externalError,
  onClearError,
  onToggleLanguage,
  onNavigate,
  onLogin,
  onSignUp,
  onQuickDemo,
}) => {
  if (screen === 'welcome') {
    return (
      <div className="auth-shell">
        <div className="row-between">
          <div className="brand-row">
            <BrandMark size={38} />
            <h1 className="brand-title">{strings.appName}</h1>
          </div>
          <LanguageToggle language={language} onToggle={onToggleLanguage} />
        </div>

        <div className="hero-frame">
          <img src="/images/welcome-hero.jpg" alt="Friends connecting on FRIENDSHIP" />
        </div>

        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <span className="demo-pill">
            {firebaseReady ? strings.liveBadge : strings.demoBadge}
          </span>
          <h2 style={{ fontSize: 28, lineHeight: 1.2, margin: '12px 0 8px' }}>
            {strings.tagline}
          </h2>
          <p className="muted" style={{ fontSize: 15, margin: 0 }}>
            {strings.welcomeSubtitle}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 'auto' }}>
          <button
            type="button"
            className="btn btn-primary btn-full"
            onClick={() => {
              onClearError();
              onNavigate('signup');
            }}
          >
            {strings.getStarted}
          </button>
          <button
            type="button"
            className="btn btn-outline btn-full"
            onClick={() => {
              onClearError();
              onNavigate('login');
            }}
          >
            {strings.iHaveAccount}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-full"
            onClick={onQuickDemo}
          >
            <Play size={16} />
            <span>{strings.tryDemoAccount}</span>
          </button>
          {firebaseReady ? (
            <LiveStatusBanner text={strings.liveAuthNote} />
          ) : (
            <DemoBanner text={strings.demoBannerShort} />
          )}
        </div>
      </div>
    );
  }

  if (screen === 'login') {
    return (
      <LoginForm
        language={language}
        strings={strings}
        firebaseReady={firebaseReady}
        isBusy={isBusy}
        externalError={externalError}
        onClearError={onClearError}
        onToggleLanguage={onToggleLanguage}
        onBack={() => {
          onClearError();
          onNavigate('welcome');
        }}
        onSwitch={() => {
          onClearError();
          onNavigate('signup');
        }}
        onSubmit={onLogin}
        onQuickDemo={onQuickDemo}
      />
    );
  }

  return (
    <SignUpForm
      language={language}
      strings={strings}
      firebaseReady={firebaseReady}
      isBusy={isBusy}
      externalError={externalError}
      onClearError={onClearError}
      onToggleLanguage={onToggleLanguage}
      onBack={() => {
        onClearError();
        onNavigate('welcome');
      }}
      onSwitch={() => {
        onClearError();
        onNavigate('login');
      }}
      onSubmit={onSignUp}
    />
  );
};

const LoginForm: React.FC<{
  language: AppLanguage;
  strings: FriendshipStrings;
  firebaseReady: boolean;
  isBusy: boolean;
  externalError: string | null;
  onClearError: () => void;
  onToggleLanguage: () => void;
  onBack: () => void;
  onSwitch: () => void;
  onSubmit: (email: string, password: string) => Promise<void>;
  onQuickDemo: () => void;
}> = ({
  language,
  strings,
  firebaseReady,
  isBusy,
  externalError,
  onClearError,
  onToggleLanguage,
  onBack,
  onSwitch,
  onSubmit,
  onQuickDemo,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@') || email.trim().length < 5) {
      setError(strings.invalidEmailError);
      return;
    }
    if (password.length < 6) {
      setError(strings.shortPasswordError);
      return;
    }
    setError(null);
    onClearError();
    await onSubmit(email.trim(), password);
  };

  const displayedError = error ?? externalError;

  return (
    <form className="auth-shell" onSubmit={handleSubmit}>
      <div className="row-between">
        <button type="button" className="icon-btn" onClick={onBack} aria-label={strings.back}>
          <ArrowLeft size={22} />
        </button>
        <LanguageToggle language={language} onToggle={onToggleLanguage} />
      </div>

      <div style={{ margin: '14px 0' }}>
        <BrandMark size={46} />
        <h2 style={{ fontSize: 25, margin: '14px 0 4px' }}>{strings.loginTitle}</h2>
        <p className="muted" style={{ margin: 0, fontSize: 14 }}>
          {strings.loginSubtitle}
        </p>
      </div>

      {firebaseReady ? (
        <LiveStatusBanner text={strings.liveAuthNote} />
      ) : (
        <DemoBanner text={strings.demoAuthNote} />
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 18 }}>
        <div className="field">
          <label>{strings.email}</label>
          <div className="input-wrap">
            <Mail size={18} className="input-icon" />
            <input
              type="email"
              autoComplete="email"
              className="input"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
                onClearError();
              }}
              placeholder="you@example.com"
            />
          </div>
        </div>

        <div className="field">
          <label>{strings.password}</label>
          <div className="input-wrap">
            <Lock size={18} className="input-icon" />
            <input
              type={showPw ? 'text' : 'password'}
              autoComplete="current-password"
              className="input"
              style={{ paddingRight: 48 }}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
                onClearError();
              }}
              placeholder="••••••"
            />
            <button
              type="button"
              className="icon-btn input-trailing"
              onClick={() => setShowPw((v) => !v)}
              aria-label="Toggle password visibility"
            >
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {displayedError && (
          <div className="error-text" role="alert">
            {displayedError}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary btn-full"
          style={{ marginTop: 6 }}
          disabled={isBusy}
        >
          {isBusy ? strings.signingIn : strings.loginButton}
        </button>

        <button
          type="button"
          className="btn btn-outline btn-full"
          disabled={isBusy}
          onClick={onQuickDemo}
        >
          <Play size={16} />
          <span>{strings.tryDemoAccount}</span>
        </button>

        <button type="button" className="btn btn-ghost btn-full" onClick={onSwitch}>
          {strings.switchToSignUp}
        </button>
      </div>
    </form>
  );
};

const SignUpForm: React.FC<{
  language: AppLanguage;
  strings: FriendshipStrings;
  firebaseReady: boolean;
  isBusy: boolean;
  externalError: string | null;
  onClearError: () => void;
  onToggleLanguage: () => void;
  onBack: () => void;
  onSwitch: () => void;
  onSubmit: (
    name: string,
    username: string,
    email: string,
    password: string,
    bio: string
  ) => Promise<void>;
}> = ({
  language,
  strings,
  firebaseReady,
  isBusy,
  externalError,
  onClearError,
  onToggleLanguage,
  onBack,
  onSwitch,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [bio, setBio] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(strings.nameRequiredError);
      return;
    }
    if (!email.includes('@') || email.trim().length < 5) {
      setError(strings.invalidEmailError);
      return;
    }
    if (password.length < 6) {
      setError(strings.shortPasswordError);
      return;
    }
    if (password !== confirmPw) {
      setError(strings.passwordMismatchError);
      return;
    }
    setError(null);
    onClearError();
    await onSubmit(name.trim(), username.trim(), email.trim(), password, bio.trim());
  };

  const displayedError = error ?? externalError;

  return (
    <form className="auth-shell" onSubmit={handleSubmit}>
      <div className="row-between">
        <button type="button" className="icon-btn" onClick={onBack} aria-label={strings.back}>
          <ArrowLeft size={22} />
        </button>
        <LanguageToggle language={language} onToggle={onToggleLanguage} />
      </div>

      <h2 style={{ fontSize: 25, margin: '8px 0 4px' }}>{strings.signUpTitle}</h2>
      <p className="muted" style={{ margin: '0 0 12px', fontSize: 14 }}>
        {strings.signUpSubtitle}
      </p>

      {firebaseReady ? (
        <LiveStatusBanner text={strings.liveAuthNote} />
      ) : (
        <DemoBanner text={strings.demoAuthNote} />
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 11, marginTop: 14 }}>
        <div className="field">
          <label>{strings.fullName}</label>
          <div className="input-wrap">
            <User size={18} className="input-icon" />
            <input
              type="text"
              autoComplete="name"
              className="input"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
            />
          </div>
        </div>

        <div className="field">
          <label>{strings.username}</label>
          <input
            type="text"
            autoComplete="username"
            className="input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="@username"
          />
        </div>

        <div className="field">
          <label>{strings.email}</label>
          <input
            type="email"
            autoComplete="email"
            className="input"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
              onClearError();
            }}
            placeholder="you@example.com"
          />
        </div>

        <div className="field">
          <label>{strings.password}</label>
          <div className="input-wrap">
            <Lock size={18} className="input-icon" />
            <input
              type={showPw ? 'text' : 'password'}
              autoComplete="new-password"
              className="input"
              style={{ paddingRight: 48 }}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
                onClearError();
              }}
            />
            <button
              type="button"
              className="icon-btn input-trailing"
              onClick={() => setShowPw((v) => !v)}
              aria-label="Toggle password visibility"
            >
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="field">
          <label>{strings.confirmPassword}</label>
          <input
            type={showPw ? 'text' : 'password'}
            autoComplete="new-password"
            className="input"
            value={confirmPw}
            onChange={(e) => {
              setConfirmPw(e.target.value);
              setError(null);
            }}
          />
        </div>

        <div className="field">
          <label>{strings.bioOptional}</label>
          <textarea
            className="textarea"
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </div>

        {displayedError && (
          <div className="error-text" role="alert">
            {displayedError}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary btn-full"
          style={{ marginTop: 4 }}
          disabled={isBusy}
        >
          {isBusy ? strings.creatingAccount : strings.signUpButton}
        </button>

        <button type="button" className="btn btn-ghost btn-full" onClick={onSwitch}>
          {strings.switchToLogin}
        </button>
      </div>
    </form>
  );
};
