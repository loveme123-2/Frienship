import React, { useRef, useState } from 'react';
import {
  Heart,
  ImagePlus,
  MessageCircle,
  Send,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { FriendshipStrings } from '../i18n/strings';
import { AppLanguage, FeedPost, UserProfile } from '../types';
import {
  Avatar,
  BrandMark,
  DemoBanner,
  EmptyState,
  InstallPwaBanner,
  LanguageToggle,
} from './Common';

export const PostCard: React.FC<{
  post: FeedPost;
  isMine: boolean;
  language: AppLanguage;
  strings: FriendshipStrings;
  onToggleLike: () => void;
  onOpenComments: () => void;
  onDelete: () => void;
}> = ({ post, isMine, language, strings, onToggleLike, onOpenComments, onDelete }) => {
  const body = language === 'bn' && post.textBn ? post.textBn : post.textEn;
  const time = language === 'bn' ? post.timeBn : post.timeEn;

  return (
    <article className="card">
      <div className="row-between">
        <div className="row" style={{ minWidth: 0 }}>
          <Avatar
            name={post.authorName}
            colorIndex={post.authorColorIndex}
            avatarUrl={post.authorAvatarUrl}
            size={42}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{post.authorName}</div>
            <div className="muted" style={{ fontSize: 12 }}>
              @{post.authorUsername} • {time}
            </div>
          </div>
        </div>
        {isMine && (
          <button
            type="button"
            className="icon-btn"
            onClick={onDelete}
            aria-label={strings.deletePost}
          >
            <Trash2 size={18} color="var(--text-muted)" />
          </button>
        )}
      </div>

      {body && (
        <p style={{ margin: '10px 0 0', fontSize: 15, whiteSpace: 'pre-wrap' }}>{body}</p>
      )}

      {post.imageUrl && (
        <img src={post.imageUrl} alt={post.authorName} className="post-image" />
      )}

      <div className="post-actions">
        <button
          type="button"
          className={`post-action-btn ${post.likedByMe ? 'liked' : ''}`}
          onClick={onToggleLike}
        >
          <Heart
            size={18}
            fill={post.likedByMe ? 'currentColor' : 'none'}
          />
          <span>
            {post.likeCount} {post.likedByMe ? strings.liked : strings.like}
          </span>
        </button>
        <button type="button" className="post-action-btn" onClick={onOpenComments}>
          <MessageCircle size={18} />
          <span>
            {post.comments.length} {strings.comment}
          </span>
        </button>
      </div>
    </article>
  );
};

export const FeedView: React.FC<{
  currentUser: UserProfile;
  friends: UserProfile[];
  posts: FeedPost[];
  language: AppLanguage;
  strings: FriendshipStrings;
  isLiveMode: boolean;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  onToggleLanguage: () => void;
  onOpenSettings: () => void;
  onOpenCreatePost: () => void;
  onToggleLike: (postId: string) => void;
  onOpenComments: (postId: string) => void;
  onDeletePost: (postId: string) => void;
  onTapFriend: (userId: string) => void;
}> = ({
  currentUser,
  friends,
  posts,
  language,
  strings,
  isLiveMode,
  canInstallPwa,
  onInstallPwa,
  onToggleLanguage,
  onOpenSettings,
  onOpenCreatePost,
  onToggleLike,
  onOpenComments,
  onDeletePost,
  onTapFriend,
}) => (
  <div className="page-scroll">
    <header className="top-bar">
      <div className="brand-row">
        <BrandMark size={38} />
        <div>
          <h1 className="brand-title">{strings.appName}</h1>
          <p className="brand-sub">{isLiveMode ? strings.liveSyncSubtitle : strings.localDemoTag}</p>
        </div>
      </div>
      <div className="row" style={{ gap: 4 }}>
        <LanguageToggle language={language} onToggle={onToggleLanguage} />
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenSettings}
          aria-label={strings.settingsTitle}
        >
          <Settings size={21} color="var(--text-muted)" />
        </button>
      </div>
    </header>

    {!isLiveMode && <DemoBanner text={strings.demoBannerShort} />}

    {canInstallPwa && (
      <InstallPwaBanner
        title={strings.installTitle}
        desc={strings.installDesc}
        buttonLabel={strings.installButton}
        onInstall={onInstallPwa}
      />
    )}

    {friends.length > 0 && (
      <section>
        <div
          className="muted"
          style={{ fontSize: 13, fontWeight: 700, padding: '0 2px 4px' }}
        >
          {strings.activeFriends}
        </div>
        <div className="friends-strip">
          {friends.map((friend) => (
            <button
              key={friend.id}
              type="button"
              className="story-chip"
              onClick={() => onTapFriend(friend.id)}
            >
              <Avatar
                name={friend.name}
                colorIndex={friend.avatarColorIndex}
                avatarUrl={friend.avatarUrl}
                size={54}
                online={friend.isOnline}
                ring
              />
              <span
                style={{
                  maxWidth: 62,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {friend.name.split(' ')[0]}
              </span>
            </button>
          ))}
        </div>
      </section>
    )}

    <button type="button" className="composer-card" onClick={onOpenCreatePost}>
      <Avatar
        name={currentUser.name}
        colorIndex={currentUser.avatarColorIndex}
        avatarUrl={currentUser.avatarUrl}
        size={40}
      />
      <span className="composer-placeholder">{strings.sharePrompt}</span>
      <ImagePlus size={22} color="var(--primary)" />
    </button>

    {posts.length === 0 ? (
      <EmptyState
        icon={<MessageCircle size={26} />}
        title={strings.emptyFeedTitle}
        body={isLiveMode ? strings.emptyLiveFeedBody : strings.emptyFeedBody}
        action={
          <button type="button" className="btn btn-primary" onClick={onOpenCreatePost}>
            {strings.createPost}
          </button>
        }
      />
    ) : (
      posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          isMine={post.authorId === currentUser.id}
          language={language}
          strings={strings}
          onToggleLike={() => onToggleLike(post.id)}
          onOpenComments={() => onOpenComments(post.id)}
          onDelete={() => onDeletePost(post.id)}
        />
      ))
    )}
  </div>
);

export const CreatePostModal: React.FC<{
  currentUser: UserProfile;
  strings: FriendshipStrings;
  isLiveMode: boolean;
  onClose: () => void;
  onPublish: (text: string, imageUrl?: string) => void;
}> = ({ currentUser, strings, isLiveMode, onClose, onPublish }) => {
  const [text, setText] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isLiveMode) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="row-between">
          <h3 style={{ margin: 0, fontSize: 18 }}>{strings.createPost}</h3>
          <div className="row" style={{ gap: 6 }}>
            <button type="button" className="icon-btn" onClick={onClose} aria-label={strings.close}>
              <X size={20} />
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ minHeight: 40, borderRadius: 999 }}
              disabled={!text.trim() && !imageUrl}
              onClick={() => onPublish(text, imageUrl)}
            >
              {strings.publishPost}
            </button>
          </div>
        </div>

        <div className="row">
          <Avatar
            name={currentUser.name}
            colorIndex={currentUser.avatarColorIndex}
            avatarUrl={currentUser.avatarUrl}
            size={40}
          />
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{currentUser.name}</div>
            <div className="muted" style={{ fontSize: 12 }}>
              {isLiveMode ? strings.liveSyncSubtitle : strings.localDemoTag}
            </div>
          </div>
        </div>

        <textarea
          className="textarea"
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={strings.postPlaceholder}
        />

        {!isLiveMode && imageUrl && (
          <div style={{ position: 'relative' }}>
            <img src={imageUrl} alt="Selected upload" className="post-image" style={{ marginTop: 0 }} />
            <button
              type="button"
              className="icon-btn"
              onClick={() => setImageUrl(undefined)}
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                background: 'rgba(255,255,255,0.88)',
                color: '#0f1d2e',
                minWidth: 40,
                minHeight: 40,
              }}
              aria-label={strings.removePhoto}
            >
              <X size={18} />
            </button>
          </div>
        )}

        {isLiveMode ? (
          <DemoBanner text={strings.livePhotoDisabledNote} />
        ) : (
          <>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFile}
            />
            <button
              type="button"
              className="btn btn-outline btn-full"
              onClick={() => fileRef.current?.click()}
            >
              <ImagePlus size={18} />
              <span>{imageUrl ? strings.changePhoto : strings.addPhoto}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export const CommentsModal: React.FC<{
  post: FeedPost;
  language: AppLanguage;
  strings: FriendshipStrings;
  onClose: () => void;
  onAddComment: (text: string) => void;
}> = ({ post, language, strings, onClose, onAddComment }) => {
  const [draft, setDraft] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onAddComment(draft);
    setDraft('');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="row-between">
          <h3 style={{ margin: 0, fontSize: 18 }}>
            {strings.comments} ({post.comments.length})
          </h3>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {strings.close}
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {post.comments.length === 0 ? (
            <p className="muted" style={{ textAlign: 'center', margin: '18px 0' }}>
              {strings.noCommentsYet}
            </p>
          ) : (
            post.comments.map((c) => (
              <div key={c.id} className="row" style={{ alignItems: 'flex-start' }}>
                <Avatar
                  name={c.authorName}
                  colorIndex={c.authorColorIndex}
                  avatarUrl={c.authorAvatarUrl}
                  size={34}
                />
                <div
                  style={{
                    flex: 1,
                    background: 'var(--surface-low)',
                    borderRadius: 14,
                    padding: '8px 12px',
                  }}
                >
                  <div className="row-between">
                    <strong style={{ fontSize: 13 }}>{c.authorName}</strong>
                    <span className="muted" style={{ fontSize: 11 }}>
                      {language === 'bn' ? c.timeBn : c.timeEn}
                    </span>
                  </div>
                  <div style={{ fontSize: 14, marginTop: 2 }}>{c.text}</div>
                </div>
              </div>
            ))
          )}
        </div>

        <form className="row" onSubmit={handleSend} style={{ marginTop: 6 }}>
          <input
            type="text"
            className="input input-pill"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={strings.writeComment}
          />
          <button
            type="submit"
            className="send-circle"
            disabled={!draft.trim()}
            aria-label={strings.send}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};
