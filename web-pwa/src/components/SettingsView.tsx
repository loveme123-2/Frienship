import React from 'react';
import {
  ArrowLeft,
  Cloud,
  Download,
  Globe,
  Info,
  LogOut,
  Moon,
  RefreshCw,
} from 'lucide-react';
import { FriendshipStrings } from '../i18n/strings';
import { AppLanguage } from '../types';

export const SettingsView: React.FC<{
  darkMode: boolean;
  language: AppLanguage;
  strings: FriendshipStrings;
  canInstallPwa: boolean;
  isStandalone: boolean;
  onInstallPwa: () => void;
  onBack: () => void;
  onToggleDarkMode: () => void;
  onSelectLanguage: (lang: AppLanguage) => void;
  onResetDemo: () => void;
  onSignOut: () => void;
}> = ({
  darkMode,
  language,
  strings,
  canInstallPwa,
  isStandalone,
  onInstallPwa,
  onBack,
  onToggleDarkMode,
  onSelectLanguage,
  onResetDemo,
  onSignOut,
}) => (
  <div style={{ minHeight: '100dvh', background: 'var(--bg)' }}>
    <div className="top-bar-sticky">
      <button type="button" className="icon-btn" onClick={onBack} aria-label={strings.back}>
        <ArrowLeft size={22} />
      </button>
      <h1 style={{ margin: 0, fontSize: 19 }}>{strings.settingsTitle}</h1>
    </div>

    <div className="page-scroll" style={{ paddingTop: 14 }}>
      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: 'var(--primary)',
          paddingLeft: 4,
        }}
      >
        {strings.appearanceSection}
      </div>
      <div className="card-flush">
        <button type="button" className="settings-row" onClick={onToggleDarkMode}>
          <span
            className="settings-icon"
            style={{ background: 'var(--primary-container)', color: 'var(--primary)' }}
          >
            <Moon size={18} />
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{strings.darkMode}</div>
            <div className="muted" style={{ fontSize: 12 }}>
              {strings.darkModeDesc}
            </div>
          </div>
          <span className={`switch ${darkMode ? 'on' : ''}`}>
            <span className="switch-thumb" />
          </span>
        </button>

        <div className="settings-divider" style={{ padding: 14 }}>
          <div className="row" style={{ marginBottom: 10 }}>
            <span
              className="settings-icon"
              style={{ background: 'var(--secondary-container)', color: 'var(--secondary)' }}
            >
              <Globe size={18} />
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{strings.languageLabel}</div>
              <div className="muted" style={{ fontSize: 12 }}>
                {strings.languageDesc}
              </div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {(['en', 'bn'] as AppLanguage[]).map((code) => (
              <button
                key={code}
                type="button"
                className={`filter-chip ${language === code ? 'active' : ''}`}
                onClick={() => onSelectLanguage(code)}
              >
                {code === 'en' ? 'English' : 'বাংলা'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* PWA Install Card */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span
          className="settings-icon"
          style={{ background: 'var(--primary-container)', color: 'var(--primary)' }}
        >
          <Download size={18} />
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 14 }}>{strings.installTitle}</div>
          <div className="muted" style={{ fontSize: 12 }}>
            {isStandalone
              ? strings.installedBadge
              : canInstallPwa
                ? strings.installDesc
                : strings.installManualHint}
          </div>
        </div>
        {canInstallPwa && !isStandalone && (
          <button
            type="button"
            className="btn btn-primary"
            style={{ minHeight: 40, padding: '0 12px', fontSize: 13 }}
            onClick={onInstallPwa}
          >
            {strings.installButton}
          </button>
        )}
      </div>

      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: 'var(--primary)',
          paddingLeft: 4,
          marginTop: 4,
        }}
      >
        {strings.prototypeSection}
      </div>
      <div className="card-flush">
        <div className="settings-row">
          <span
            className="settings-icon"
            style={{ background: 'var(--secondary-container)', color: 'var(--secondary)' }}
          >
            <Info size={18} />
          </span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{strings.prototypeModeTitle}</div>
            <div className="muted" style={{ fontSize: 12 }}>
              {strings.prototypeModeDesc}
            </div>
          </div>
        </div>
        <div className="settings-row settings-divider">
          <span
            className="settings-icon"
            style={{ background: 'var(--primary-container)', color: 'var(--primary)' }}
          >
            <Cloud size={18} />
          </span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{strings.firebaseReadyTitle}</div>
            <div className="muted" style={{ fontSize: 12 }}>
              {strings.firebaseReadyDesc}
            </div>
          </div>
        </div>
        <button type="button" className="settings-row settings-divider" onClick={onResetDemo}>
          <span
            className="settings-icon"
            style={{ background: 'var(--primary-container)', color: 'var(--primary)' }}
          >
            <RefreshCw size={18} />
          </span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{strings.resetDemoData}</div>
            <div className="muted" style={{ fontSize: 12 }}>
              {strings.resetDemoDesc}
            </div>
          </div>
        </button>
      </div>

      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: 'var(--primary)',
          paddingLeft: 4,
          marginTop: 4,
        }}
      >
        {strings.accountSection}
      </div>
      <div className="card-flush">
        <button type="button" className="settings-row" onClick={onSignOut}>
          <span
            className="settings-icon"
            style={{ background: 'rgba(220,38,38,0.12)', color: 'var(--error)' }}
          >
            <LogOut size={18} />
          </span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--error)' }}>
              {strings.signOut}
            </div>
            <div className="muted" style={{ fontSize: 12 }}>
              {strings.signOutDesc}
            </div>
          </div>
        </button>
      </div>

      <div className="muted" style={{ textAlign: 'center', fontSize: 12, padding: '8px 0' }}>
        {strings.versionLabel}
      </div>
    </div>
  </div>
);
