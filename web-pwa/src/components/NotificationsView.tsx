import React from 'react';
import {
  BellOff,
  Heart,
  MailCheck,
  MessageCircle,
  UserPlus,
  Users,
} from 'lucide-react';
import { FriendshipStrings } from '../i18n/strings';
import { AppLanguage, AppNotification, NotificationKind } from '../types';
import { Avatar, EmptyState } from './Common';

function badgeMeta(kind: NotificationKind): { bg: string; icon: React.ReactNode } {
  switch (kind) {
    case 'like':
      return { bg: '#E14B6A', icon: <Heart size={10} fill="#fff" /> };
    case 'comment':
      return { bg: '#1565C0', icon: <MessageCircle size={10} /> };
    case 'friend_request':
      return { bg: '#0284C7', icon: <UserPlus size={10} /> };
    case 'friend_accepted':
      return { bg: '#1565C0', icon: <Users size={10} /> };
    case 'message':
      return { bg: '#0D9488', icon: <MailCheck size={10} /> };
  }
}

export const NotificationsView: React.FC<{
  notifications: AppNotification[];
  language: AppLanguage;
  strings: FriendshipStrings;
  onMarkAllRead: () => void;
  onTapNotification: (item: AppNotification) => void;
}> = ({ notifications, language, strings, onMarkAllRead, onTapNotification }) => {
  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="page-scroll">
      <div className="row-between">
        <div>
          <h1 style={{ margin: 0, fontSize: 24 }}>{strings.notificationsTitle}</h1>
          {unread > 0 && (
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary)' }}>
              {unread} {strings.unreadCount}
            </div>
          )}
        </div>
        {unread > 0 && (
          <button type="button" className="btn btn-ghost" onClick={onMarkAllRead}>
            {strings.markAllRead}
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<BellOff size={26} />}
          title={strings.notificationsTitle}
          body={strings.noNotifications}
        />
      ) : (
        notifications.map((item) => {
          const meta = badgeMeta(item.kind);
          return (
            <button
              key={item.id}
              type="button"
              className={`card ${item.isRead ? '' : 'unread-card'}`}
              style={{
                width: '100%',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
              onClick={() => onTapNotification(item)}
            >
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <Avatar
                  name={item.actorName}
                  colorIndex={item.actorColorIndex}
                  size={44}
                />
                <span className="notif-badge-icon" style={{ background: meta.bg }}>
                  {meta.icon}
                </span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14 }}>
                  <strong>{item.actorName}</strong>{' '}
                  {language === 'bn' ? item.textBn : item.textEn}
                </div>
                <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                  {language === 'bn' ? item.timeBn : item.timeEn}
                </div>
              </div>
              {!item.isRead && <span className="unread-dot" />}
            </button>
          );
        })
      )}
    </div>
  );
};
