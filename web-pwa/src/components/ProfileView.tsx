import React, { useRef, useState } from 'react';
import {
  Calendar,
  Camera,
  Edit3,
  MapPin,
  MessageCircle,
  Settings,
  X,
} from 'lucide-react';
import { FriendshipStrings } from '../i18n/strings';
import { AppLanguage, FeedPost, UserProfile } from '../types';
import { Avatar, EmptyState } from './Common';
import { PostCard } from './FeedView';

export const ProfileView: React.FC<{
  user: UserProfile;
  myPosts: FeedPost[];
  friendCount: number;
  language: AppLanguage;
  strings: FriendshipStrings;
  isLiveMode: boolean;
  onOpenSettings: () => void;
  onUpdateProfile: (name: string, bio: string, location: string, avatarUrl?: string) => void;
  onToggleLike: (postId: string) => void;
  onOpenComments: (postId: string) => void;
  onDeletePost: (postId: string) => void;
  onOpenCreatePost: () => void;
}> = ({
  user,
  myPosts,
  friendCount,
  language,
  strings,
  isLiveMode,
  onOpenSettings,
  onUpdateProfile,
  onToggleLike,
  onOpenComments,
  onDeletePost,
  onOpenCreatePost,
}) => {
  const [editing, setEditing] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isLiveMode) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateProfile(
          user.name,
          language === 'bn' ? user.bioBn : user.bioEn,
          language === 'bn' ? user.locationBn : user.locationEn,
          reader.result
        );
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="page-scroll-flush">
      <div>
        <div className="profile-cover">
          <h1 style={{ margin: 0, fontSize: 19, paddingTop: 10, paddingLeft: 4 }}>
            {strings.profileTitle}
          </h1>
          <button
            type="button"
            className="icon-btn"
            style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}
            onClick={onOpenSettings}
            aria-label={strings.settingsTitle}
          >
            <Settings size={20} />
          </button>
        </div>

        <div className="profile-card">
          <div className="profile-avatar-row">
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  background: 'var(--surface)',
                  padding: 4,
                  borderRadius: '50%',
                  display: 'inline-flex',
                }}
              >
                <Avatar
                  name={user.name}
                  colorIndex={user.avatarColorIndex}
                  avatarUrl={user.avatarUrl}
                  size={84}
                />
              </div>
              {!isLiveMode && (
                <>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleAvatar}
                  />
                  <button
                    type="button"
                    className="avatar-camera-btn"
                    onClick={() => fileRef.current?.click()}
                    aria-label={strings.changeAvatar}
                  >
                    <Camera size={15} />
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              className="btn btn-outline"
              style={{ borderRadius: 999, minHeight: 42 }}
              onClick={() => setEditing(true)}
            >
              <Edit3 size={15} />
              <span>{strings.editProfile}</span>
            </button>
          </div>

          <h2 style={{ margin: 0, fontSize: 22 }}>{user.name}</h2>
          <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: 14 }}>
            @{user.username}
          </div>

          <p style={{ margin: '8px 0 10px', fontSize: 15 }}>
            {language === 'bn' ? user.bioBn : user.bioEn}
          </p>

          <div className="row muted" style={{ fontSize: 12, flexWrap: 'wrap', gap: 14 }}>
            <span className="row" style={{ gap: 4 }}>
              <MapPin size={14} />
              {language === 'bn' ? user.locationBn : user.locationEn}
            </span>
            <span className="row" style={{ gap: 4 }}>
              <Calendar size={14} />
              {language === 'bn' ? user.joinedBn : user.joinedEn}
            </span>
          </div>

          <div className="stats-grid">
            <div className="stat-box">
              <strong>{myPosts.length}</strong>
              <span style={{ fontSize: 12 }}>{strings.postsLabel}</span>
            </div>
            <div className="stat-box">
              <strong>{friendCount}</strong>
              <span style={{ fontSize: 12 }}>{strings.friendsLabel}</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h3 style={{ margin: '4px 0 0', fontSize: 16 }}>{strings.myPosts}</h3>
        {myPosts.length === 0 ? (
          <EmptyState
            icon={<MessageCircle size={24} />}
            title={strings.emptyFeedTitle}
            body={strings.noOwnPosts}
            action={
              <button type="button" className="btn btn-primary" onClick={onOpenCreatePost}>
                {strings.createPost}
              </button>
            }
          />
        ) : (
          myPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              isMine
              language={language}
              strings={strings}
              onToggleLike={() => onToggleLike(post.id)}
              onOpenComments={() => onOpenComments(post.id)}
              onDelete={() => onDeletePost(post.id)}
            />
          ))
        )}
      </div>

      {editing && (
        <EditProfileModal
          user={user}
          language={language}
          strings={strings}
          onClose={() => setEditing(false)}
          onSave={(name, bio, location) => {
            onUpdateProfile(name, bio, location);
            setEditing(false);
          }}
        />
      )}
    </div>
  );
};

const EditProfileModal: React.FC<{
  user: UserProfile;
  language: AppLanguage;
  strings: FriendshipStrings;
  onClose: () => void;
  onSave: (name: string, bio: string, location: string) => void;
}> = ({ user, language, strings, onClose, onSave }) => {
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(language === 'bn' ? user.bioBn : user.bioEn);
  const [location, setLocation] = useState(
    language === 'bn' ? user.locationBn : user.locationEn
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="row-between">
          <h3 style={{ margin: 0, fontSize: 18 }}>{strings.editProfile}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={strings.close}>
            <X size={20} />
          </button>
        </div>

        <div className="field">
          <label>{strings.fullName}</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="field">
          <label>{strings.bioOptional}</label>
          <textarea
            className="textarea"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </div>

        <div className="field">
          <label>{strings.locationLabel}</label>
          <input
            className="input"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <div className="row" style={{ marginTop: 6 }}>
          <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={onClose}>
            {strings.cancel}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            onClick={() => onSave(name, bio, location)}
          >
            {strings.saveChanges}
          </button>
        </div>
      </div>
    </div>
  );
};
