import React from 'react';
import { Globe, Info, MessageCircle, Download } from 'lucide-react';
import { AVATAR_GRADIENTS } from '../data/demoData';
import { AppLanguage } from '../types';

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'F';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export const Avatar: React.FC<{
  name: string;
  colorIndex: number;
  avatarUrl?: string;
  size?: number;
  online?: boolean;
  ring?: boolean;
}> = ({ name, colorIndex, avatarUrl, size = 44, online = false, ring = false }) => {
  const [from, to] = AVATAR_GRADIENTS[Math.abs(colorIndex) % AVATAR_GRADIENTS.length];
  return (
    <div
      className={`avatar ${ring ? 'avatar-ring' : ''}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.34) }}
    >
      <div
        className="avatar-inner"
        style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt={name} />
        ) : (
          <span>{getInitials(name)}</span>
        )}
      </div>
      {online && <span className="online-dot" aria-label="Online demo" />}
    </div>
  );
};

export const BrandMark: React.FC<{ size?: number }> = ({ size = 38 }) => (
  <span className="brand-mark" style={{ width: size, height: size }}>
    <MessageCircle size={Math.round(size * 0.56)} strokeWidth={2.4} />
  </span>
);

export const LanguageToggle: React.FC<{
  language: AppLanguage;
  onToggle: () => void;
}> = ({ language, onToggle }) => (
  <button type="button" className="lang-pill" onClick={onToggle}>
    <Globe size={15} />
    <span>{language === 'en' ? 'বাংলা' : 'EN'}</span>
  </button>
);

export const DemoBanner: React.FC<{ text: string }> = ({ text }) => (
  <div className="demo-banner" role="note">
    <Info size={16} style={{ flexShrink: 0, marginTop: 1 }} />
    <span>{text}</span>
  </div>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  body: string;
  action?: React.ReactNode;
}> = ({ icon, title, body, action }) => (
  <div className="empty-state">
    <div className="empty-icon">{icon}</div>
    <h3 style={{ margin: 0, fontSize: 16 }}>{title}</h3>
    <p className="muted" style={{ margin: 0, fontSize: 14 }}>
      {body}
    </p>
    {action && <div style={{ marginTop: 6 }}>{action}</div>}
  </div>
);

export const InstallPwaBanner: React.FC<{
  title: string;
  desc: string;
  buttonLabel: string;
  onInstall: () => void;
}> = ({ title, desc, buttonLabel, onInstall }) => (
  <div
    className="card"
    style={{
      background: 'var(--primary-container)',
      borderColor: 'rgba(21, 101, 192, 0.25)',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
    }}
  >
    <img
      src="/icons/icon-192.png"
      alt="FRIENDSHIP icon"
      style={{ width: 42, height: 42, borderRadius: 12, flexShrink: 0 }}
    />
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--on-primary-container)' }}>
        {title}
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{desc}</div>
    </div>
    <button
      type="button"
      className="btn btn-primary"
      style={{ minHeight: 40, padding: '0 12px', fontSize: 13 }}
      onClick={onInstall}
    >
      <Download size={15} />
      <span>{buttonLabel}</span>
    </button>
  </div>
);
