import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { img } from "../data/assets";
import { apiRequest } from "../lib/api";
import { buildFullName, formatDateTime } from "../lib/formatters";
import { connectRealtime } from "../lib/realtime";

function avatarFor(user) {
  return user?.avatar || img.coachAvatar;
}

function sortConversations(items) {
  return [...items].sort((first, second) => new Date(second.lastMessage?.createdAt || 0) - new Date(first.lastMessage?.createdAt || 0));
}

function buildConversationKey(firstUserId, secondUserId) {
  return [String(firstUserId), String(secondUserId)].sort().join(":");
}

function ensureConversation(items, participant, currentUserId) {
  if (!participant?.id || !currentUserId) {
    return items;
  }

  const conversationKey = buildConversationKey(currentUserId, participant.id);
  const existingConversation = items.find(
    (conversation) => conversation.conversationKey === conversationKey || conversation.participant?.id === participant.id
  );

  if (existingConversation) {
    return items.map((conversation) =>
      conversation.conversationKey === existingConversation.conversationKey
        ? {
            ...conversation,
            participant: existingConversation.participant || participant,
          }
        : conversation
    );
  }

  return sortConversations([
    {
      conversationKey,
      participant,
      lastMessage: null,
      unreadCount: 0,
    },
    ...items,
  ]);
}

export default function MessengerContent({ initialParticipant = null }) {
  const { token, user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedConversationKey, setSelectedConversationKey] = useState("");
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [conversationLoading, setConversationLoading] = useState(false);
  const [error, setError] = useState("");

  const filteredConversations = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) {
      return conversations;
    }

    return conversations.filter((conversation) => buildFullName(conversation.participant).toLowerCase().includes(term));
  }, [conversations, search]);

  useEffect(() => {
    let cancelled = false;

    async function loadConversations() {
      try {
        setLoading(true);
        const response = await apiRequest("/api/messages");
        if (cancelled) {
          return;
        }

        const nextConversations = ensureConversation(
          sortConversations(response.data || []),
          initialParticipant,
          user?.id
        );
        setConversations(nextConversations);

        if (nextConversations.length > 0) {
          setSelectedConversationKey((current) => current || nextConversations[0].conversationKey);
          setSelectedParticipant((current) => current || nextConversations[0].participant);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadConversations();

    return () => {
      cancelled = true;
    };
  }, [initialParticipant, user?.id]);

  useEffect(() => {
    if (!initialParticipant?.id || !user?.id) {
      return;
    }

    const conversationKey = buildConversationKey(user.id, initialParticipant.id);
    setSelectedParticipant(initialParticipant);
    setSelectedConversationKey(conversationKey);
    setConversations((current) => ensureConversation(current, initialParticipant, user.id));
  }, [initialParticipant, user?.id]);

  useEffect(() => {
    let cancelled = false;

    async function loadConversation() {
      if (!selectedParticipant?.id) {
        setMessages([]);
        return;
      }

      try {
        setConversationLoading(true);
        const response = await apiRequest(`/api/messages/conversation/${selectedParticipant.id}`);
        if (cancelled) {
          return;
        }

        setSelectedParticipant(response.data.participant);
        setMessages(response.data.messages || []);
        setConversations((current) =>
          current.map((conversation) =>
            conversation.conversationKey === selectedConversationKey
              ? {
                  ...conversation,
                  unreadCount: 0,
                }
              : conversation
          )
        );
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message);
        }
      } finally {
        if (!cancelled) {
          setConversationLoading(false);
        }
      }
    }

    loadConversation();

    return () => {
      cancelled = true;
    };
  }, [selectedConversationKey, selectedParticipant?.id]);

  useEffect(() => {
    const socket = connectRealtime(token, {
      "message:new": (payload) => {
        const otherParticipant = payload.senderId === user?.id ? payload.recipient : payload.sender;
        const isSelected = payload.conversationKey === selectedConversationKey;

        setConversations((current) => {
          const existing = current.find((conversation) => conversation.conversationKey === payload.conversationKey);
          const nextConversation = {
            conversationKey: payload.conversationKey,
            participant: existing?.participant || otherParticipant,
            lastMessage: payload,
            unreadCount:
              payload.recipientId === user?.id && !isSelected
                ? (existing?.unreadCount || 0) + 1
                : 0,
          };

          if (!existing) {
            return sortConversations([nextConversation, ...current]);
          }

          return sortConversations(
            current.map((conversation) =>
              conversation.conversationKey === payload.conversationKey ? nextConversation : conversation
            )
          );
        });

        if (isSelected) {
          setMessages((current) => {
            if (current.some((message) => message.id === payload.id)) {
              return current;
            }

            return [...current, payload];
          });

          if (payload.recipientId === user?.id && otherParticipant?.id) {
            apiRequest(`/api/messages/conversation/${otherParticipant.id}/read`, {
              method: "PATCH",
            }).catch(() => {});
          }
        }
      },
    });

    return () => {
      socket?.close();
    };
  }, [selectedConversationKey, token, user?.id]);

  async function sendMessage() {
    if (!draft.trim() || !selectedParticipant?.id) {
      return;
    }

    try {
      const response = await apiRequest("/api/messages", {
        method: "POST",
        body: {
          recipientId: selectedParticipant.id,
          content: draft.trim(),
        },
      });

      setDraft("");
      setMessages((current) => {
        if (current.some((message) => message.id === response.data.id)) {
          return current;
        }

        return [...current, response.data];
      });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function handleConversationSelection(conversation) {
    setSelectedConversationKey(conversation.conversationKey);
    setSelectedParticipant(conversation.participant);
  }

  return (
    <div className="d-flex flex-column flex-md-row flex-grow-1 min-h-0 overflow-hidden bg-k-surface-low">
      <div className="border-end bg-k-surface-lowest d-flex flex-column" style={{ width: "100%", maxWidth: 380 }}>
        <div className="p-4 border-bottom">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h4 fw-bold text-k-primary mb-0">Messages</h2>
            <button type="button" className="btn btn-light rounded-circle p-2">
              <span className="material-symbols-outlined">forum</span>
            </button>
          </div>
          <div className="position-relative">
            <span className="material-symbols-outlined position-absolute top-50 translate-middle-y ms-3 text-k-muted">search</span>
            <input
              type="search"
              className="form-control rounded-pill ps-5 border-0 bg-k-surface-low"
              placeholder="Rechercher..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>
        <div className="flex-grow-1 overflow-auto p-2">
          {loading ? <div className="small text-k-muted p-3">Chargement des conversations...</div> : null}
          {!loading && filteredConversations.length === 0 ? (
            <div className="small text-k-muted p-3">Aucune conversation pour le moment.</div>
          ) : null}
          {filteredConversations.map((conversation) => {
            const active = conversation.conversationKey === selectedConversationKey;

            return (
              <button
                key={conversation.conversationKey}
                type="button"
                onClick={() => handleConversationSelection(conversation)}
                className={`w-100 text-start border-0 p-3 rounded-3 mb-1 d-flex gap-3 bg-transparent ${
                  active ? "bg-k-surface-lowest shadow-sm border-start border-4 border-success" : ""
                }`}
              >
                <img src={avatarFor(conversation.participant)} alt="" width={48} height={48} className="rounded-circle" />
                <div className="min-w-0 flex-grow-1">
                  <div className="d-flex justify-content-between gap-2">
                    <span className="fw-bold text-truncate">{buildFullName(conversation.participant)}</span>
                    <span className="small text-k-secondary text-nowrap">
                      {conversation.lastMessage?.createdAt ? formatDateTime(conversation.lastMessage.createdAt) : "-"}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center gap-2">
                    <p className="small text-k-muted text-truncate mb-0">{conversation.lastMessage?.content || "Aucun message"}</p>
                    {conversation.unreadCount > 0 ? <span className="badge rounded-pill bg-danger">{conversation.unreadCount}</span> : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
      <section className="d-flex flex-column flex-grow-1 min-w-0 bg-k-surface">
        <header className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom bg-k-surface-lowest bg-opacity-75">
          <div className="d-flex align-items-center gap-3">
            <img src={avatarFor(selectedParticipant)} alt="" width={44} height={44} className="rounded-circle" />
            <div>
              <h2 className="h6 fw-bold mb-0">{selectedParticipant ? buildFullName(selectedParticipant) : "Selectionnez une conversation"}</h2>
              <span className="small text-k-muted">
                <span className="d-inline-block rounded-circle bg-success me-1" style={{ width: 8, height: 8 }} />
                Temps reel actif
              </span>
            </div>
          </div>
        </header>
        <div className="flex-grow-1 p-4 overflow-auto">
          {conversationLoading ? <div className="small text-k-muted">Chargement...</div> : null}
          {!conversationLoading && messages.length === 0 ? (
            <div className="small text-k-muted">
              {selectedParticipant
                ? `Commencez la conversation avec ${buildFullName(selectedParticipant)}.`
                : "Commencez la conversation avec votre interlocuteur."}
            </div>
          ) : null}
          {messages.map((message) => {
            const mine = message.senderId === user?.id;

            return (
              <div key={message.id} className={`d-flex ${mine ? "justify-content-end" : "justify-content-start"} mb-3`}>
                <div className={`${mine ? "kinetic-gradient text-white" : "bg-k-surface-low"} rounded-4 p-3`} style={{ maxWidth: "75%" }}>
                  <p className="small mb-1">{message.content}</p>
                  <div className={`small ${mine ? "text-white-50" : "text-k-muted"}`}>{formatDateTime(message.createdAt)}</div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="p-3 border-top bg-k-surface-lowest">
          {error ? <div className="small text-danger mb-2">{error}</div> : null}
          <div className="input-group">
            <input
              type="text"
              className="form-control rounded-pill border-0 bg-k-surface-low"
              placeholder="Ecrire un message..."
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  sendMessage();
                }
              }}
              disabled={!selectedParticipant}
            />
            <button type="button" className="btn kinetic-gradient text-white rounded-pill ms-2" onClick={sendMessage} disabled={!selectedParticipant}>
              <span className="material-symbols-outlined">send</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
