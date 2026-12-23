import React from 'react';
import {
  MessageCircle,
  Search,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { FriendshipStrings } from '../i18n/strings';
import { AppLanguage, FriendRelationship, UserProfile } from '../types';
import { Avatar, EmptyState } from './Common';

export const FriendsView: React.FC<{
  users: UserProfile[];
  relationships: Record<string, FriendRelationship>;
  searchQuery: string;
  selectedTab: number;
  pendingCount: number;
  language: AppLanguage;
  strings: FriendshipStrings;
  onSearchChange: (q: string) => void;
  onSelectTab: (index: number) => void;
  onAddFriend: (id: string) => void;
  onCancelRequest: (id: string) => void;
  onAcceptRequest: (id: string) => void;
  onDeclineRequest: (id: string) => void;
  onRemoveFriend: (id: string) => void;
  onMessageFriend: (id: string) => void;
}> = ({
  users,
  relationships,
  searchQuery,
  selectedTab,
  pendingCount,
  language,
  strings,
  onSearchChange,
  onSelectTab,
  onAddFriend,
  onCancelRequest,
  onAcceptRequest,
  onDeclineRequest,
  onRemoveFriend,
  onMessageFriend,
}) => {
  const query = searchQuery.trim().toLowerCase();
  const friendCount = users.filter((u) => relationships[u.id] === 'friend').length;

  const list = query
    ? users.filter(
        (u) =>
          u.name.toLowerCase().includes(query) ||
          u.username.toLowerCase().includes(query)
      )
    : users.filter((u) => {
        const rel = relationships[u.id] ?? 'none';
        if (selectedTab === 0) return rel === 'friend';
        if (selectedTab === 1) return rel === 'request_received';
        return rel === 'none' || rel === 'request_sent';
      });

  return (
    <div className="page-scroll">
      <div className="row-between">
        <h1 style={{ margin: 0, fontSize: 24 }}>{strings.friendsTitle}</h1>
        <span className="demo-pill">
          {friendCount} {strings.friendsCount}
        </span>
      </div>

      <div className="input-wrap">
        <Search size={18} className="input-icon" />
        <input
          type="search"
          className="input input-pill"
          style={{ paddingRight: searchQuery ? 48 : 14 }}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={strings.searchPeople}
        />
        {searchQuery && (
          <button
            type="button"
            className="icon-btn input-trailing"
            onClick={() => onSearchChange('')}
            aria-label={strings.cancel}
          >
            <X size={18} />
          </button>
        )}
      </div>

      {!query && (
        <div className="chip-row">
          {[
            strings.tabMyFriends,
            pendingCount > 0 ? `${strings.tabRequests} (${pendingCount})` : strings.tabRequests,
            strings.tabDiscover,
          ].map((label, idx) => (
            <button
              key={idx}
              type="button"
              className={`filter-chip ${selectedTab === idx ? 'active' : ''}`}
              onClick={() => onSelectTab(idx)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {list.length === 0 ? (
        <EmptyState
          icon={query ? <Search size={26} /> : <Users size={26} />}
          title={
            query
              ? strings.noSearchResults
              : selectedTab === 1
                ? strings.noRequestsYet
                : strings.noFriendsYet
          }
          body={strings.localDemoTag}
        />
      ) : (
        list.map((user) => {
          const rel = relationships[user.id] ?? 'none';
          return (
            <div key={user.id} className="card">
              <div className="row" style={{ alignItems: 'flex-start' }}>
                <Avatar
                  name={user.name}
                  colorIndex={user.avatarColorIndex}
                  avatarUrl={user.avatarUrl}
                  size={50}
                  online={user.isOnline}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{user.name}</div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    @{user.username} • {language === 'bn' ? user.locationBn : user.locationEn}
                  </div>
                  <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
                    {language === 'bn' ? user.bioBn : user.bioEn}
                  </div>
                </div>
              </div>

              <div className="row" style={{ marginTop: 12 }}>
                {rel === 'friend' && (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ flex: 1 }}
                      onClick={() => onMessageFriend(user.id)}
                    >
                      <MessageCircle size={17} />
                      <span>{strings.message}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => onRemoveFriend(user.id)}
                      aria-label={strings.removeFriend}
                    >
                      <UserMinus size={17} />
                    </button>
                  </>
                )}

                {rel === 'request_received' && (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ flex: 1 }}
                      onClick={() => onAcceptRequest(user.id)}
                    >
                      {strings.accept}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ flex: 1 }}
                      onClick={() => onDeclineRequest(user.id)}
                    >
                      {strings.decline}
                    </button>
                  </>
                )}

                {rel === 'request_sent' && (
                  <button
                    type="button"
                    className="btn btn-outline btn-full"
                    onClick={() => onCancelRequest(user.id)}
                  >
                    {strings.requested} • {strings.cancelRequest}
                  </button>
                )}

                {rel === 'none' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-full"
                    onClick={() => onAddFriend(user.id)}
                  >
                    <UserPlus size={17} />
                    <span>{strings.addFriend}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};
