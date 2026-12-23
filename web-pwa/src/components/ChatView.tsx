import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, MessageCircle, Send } from 'lucide-react';
import { FriendshipStrings } from '../i18n/strings';
import { ChatMessage, UserProfile } from '../types';
import { Avatar, DemoBanner, EmptyState } from './Common';

export const ChatListView: React.FC<{
  friends: UserProfile[];
  messages: ChatMessage[];
  lastMessageByPeer?: Record<string, { text: string; timeLabel: string }>;
  isLiveMode: boolean;
  strings: FriendshipStrings;
  onOpenChat: (userId: string) => void;
}> = ({ friends, messages, lastMessageByPeer, isLiveMode, strings, onOpenChat }) => (
  <div className="page-scroll">
    <div className="row-between">
      <h1 style={{ margin: 0, fontSize: 24 }}>{strings.chatTitle}</h1>
      <span className="demo-pill">
        {isLiveMode ? strings.liveBadge : strings.localOnlyLabel}
      </span>
    </div>

    {!isLiveMode && <DemoBanner text={strings.demoChatNotice} />}

    {friends.length === 0 ? (
      <EmptyState
        icon={<MessageCircle size={26} />}
        title={strings.startConversation}
        body={strings.noChatsYet}
      />
    ) : (
      friends.map((friend) => {
        const peerMsgs = messages.filter((m) => m.peerUserId === friend.id);
        const last = peerMsgs[peerMsgs.length - 1];
        const summary = lastMessageByPeer?.[friend.id];
        const displayMsg = summary?.text || last?.text || strings.startConversation;
        const displayTime = summary?.timeLabel || last?.timeLabel || '';
        return (
          <button
            key={friend.id}
            type="button"
            className="card"
            style={{ width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 12 }}
            onClick={() => onOpenChat(friend.id)}
          >
            <Avatar
              name={friend.name}
              colorIndex={friend.avatarColorIndex}
              avatarUrl={friend.avatarUrl}
              size={50}
              online={friend.isOnline}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="row-between">
                <strong style={{ fontSize: 15 }}>{friend.name}</strong>
                <span className="muted" style={{ fontSize: 11 }}>
                  {displayTime}
                </span>
              </div>
              <div
                className="muted"
                style={{
                  fontSize: 13,
                  marginTop: 2,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {displayMsg}
              </div>
            </div>
          </button>
        );
      })
    )}
  </div>
);

export const ChatConversationView: React.FC<{
  peer: UserProfile;
  currentUserId: string;
  messages: ChatMessage[];
  isLiveMode: boolean;
  strings: FriendshipStrings;
  onBack: () => void;
  onSend: (text: string) => void;
}> = ({ peer, currentUserId, messages, isLiveMode, strings, onBack, onSend }) => {
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSend(draft);
    setDraft('');
  };

  return (
    <div className="chat-screen">
      <div className="top-bar-sticky">
        <button type="button" className="icon-btn" onClick={onBack} aria-label={strings.back}>
          <ArrowLeft size={22} />
        </button>
        <Avatar
          name={peer.name}
          colorIndex={peer.avatarColorIndex}
          avatarUrl={peer.avatarUrl}
          size={40}
          online={peer.isOnline}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{peer.name}</div>
          <div className="muted" style={{ fontSize: 11 }}>
            {isLiveMode
              ? strings.liveChatSubtitle
              : `${strings.onlineDemo} • ${strings.localOnlyLabel}`}
          </div>
        </div>
      </div>

      {!isLiveMode && (
        <div style={{ padding: '8px 14px 0' }}>
          <DemoBanner text={strings.demoChatNotice} />
        </div>
      )}

      <div className="chat-messages">
        {messages.map((m) => {
          const isMine = m.senderId === currentUserId;
          return (
            <div key={m.id} className={`bubble-row ${isMine ? 'mine' : 'theirs'}`}>
              <div className={`bubble ${isMine ? 'mine' : 'theirs'}`}>{m.text}</div>
              <div className="bubble-time">
                {isMine
                  ? `${m.timeLabel} • ${m.isLocalOnly ? strings.sentLocally : strings.sentCloud}`
                  : m.timeLabel}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      <form className="chat-composer" onSubmit={submit}>
        <input
          type="text"
          className="input input-pill"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={strings.typeMessage}
        />
        <button
          type="submit"
          className="send-circle"
          disabled={!draft.trim()}
          aria-label={strings.send}
        >
          <Send size={19} />
        </button>
      </form>
    </div>
  );
};
