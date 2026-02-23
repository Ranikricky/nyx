"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { demoChat } from "@/lib/demo/data";
import { isOfflineDemoMode } from "@/lib/demo/mode";
import { instagramProfileUrl } from "@/lib/security/links";
import { createClient } from "@/lib/supabase/browser";

interface ChatMessage {
  id: string;
  message_text: string;
  created_at: string;
  sender: {
    name: string;
    instagram_handle: string;
    verified_badge: boolean;
  } | null;
}

type ChatRow = {
  id: string;
  message_text: string;
  created_at: string;
  sender:
    | {
        name: string;
        instagram_handle: string;
        verified_badge: boolean;
      }
    | Array<{
        name: string;
        instagram_handle: string;
        verified_badge: boolean;
      }>
    | null;
};

export function ChatRoom({ roomId, canPost }: { roomId: string; canPost: boolean }) {
  const offlineDemo = isOfflineDemoMode();
  const supabase = useMemo(() => (offlineDemo ? null : createClient()), [offlineDemo]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (offlineDemo || !supabase) {
      if (roomId.includes("party")) {
        setMessages(demoChat.party as ChatMessage[]);
      } else if (roomId.includes("event")) {
        setMessages(demoChat.event as ChatMessage[]);
      } else {
        setMessages(demoChat.venue as ChatMessage[]);
      }
      return;
    }

    const load = async () => {
      const { data, error: loadError } = await supabase
        .from("chat_messages")
        .select("id,message_text,created_at,sender:users_profile(name,instagram_handle,verified_badge)")
        .eq("room_id", roomId)
        .eq("soft_deleted", false)
        .gt("visibility_until", new Date().toISOString())
        .order("created_at", { ascending: true })
        .limit(100);

      if (!loadError) {
        const normalized = ((data as ChatRow[]) ?? []).map((entry) => ({
          ...entry,
          sender: Array.isArray(entry.sender) ? entry.sender[0] ?? null : entry.sender
        }));
        setMessages(normalized as ChatMessage[]);
      }
    };

    void load();

    const channel: RealtimeChannel = supabase
      .channel(`room-${roomId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages", filter: `room_id=eq.${roomId}` },
        () => {
          void load();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [offlineDemo, roomId, supabase]);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!text.trim()) {
      return;
    }

    if (offlineDemo || !supabase) {
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now()),
          message_text: text.trim(),
          created_at: new Date().toISOString(),
          sender: { name: "Demo User", instagram_handle: "nyx.live", verified_badge: false }
        }
      ]);
      setText("");
      return;
    }

    const { error: sendError } = await supabase.rpc("create_chat_message", {
      p_room_id: roomId,
      p_message_text: text.trim()
    });

    if (sendError) {
      setError(sendError.message);
      return;
    }

    setText("");
  };

  return (
    <section className="nyx-card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Decision Intel</p>
          <h3 className="nyx-title text-xl">Live Chat</h3>
        </div>
        <span className="rounded-full border border-neon/30 bg-white/70 px-3 py-1 text-[11px] uppercase tracking-[0.15em] text-muted">
          Ephemeral
        </span>
      </div>

      <div className="mb-3 max-h-80 space-y-2 overflow-y-auto rounded-2xl bg-white/58 p-3">
        {messages.map((message, index) => (
          <div
            key={message.id}
            className="nyx-panel nyx-message-enter rounded-xl p-2.5 text-sm"
            style={{ animationDelay: `${Math.min(index * 28, 180)}ms` }}
          >
            <a
              href={instagramProfileUrl(message.sender?.instagram_handle)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-neon"
            >
              {message.sender?.name ?? "Unknown"}
            </a>
            <p className="mt-0.5 text-ink">{message.message_text}</p>
          </div>
        ))}
        {!messages.length && <p className="text-sm text-muted">No intel yet. Ask about queue time and entry.</p>}
      </div>

      {canPost ? (
        <form onSubmit={send} className="flex gap-2">
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={280}
            placeholder="Ask: cover charge? queue time?"
            className="flex-1 rounded-xl border border-neon/25 bg-white/85 px-3 py-2"
          />
          <button type="submit" className="nyx-interactive nyx-neon-btn rounded-xl px-4 py-2 text-sm font-semibold">
            Send
          </button>
        </form>
      ) : (
        <p className="text-xs text-muted">Posting disabled for this room.</p>
      )}
      <p className="mt-2 text-[11px] text-muted">
        Safety: no links, abusive language, or doxxing. Report suspicious messages in admin review.
      </p>

      {error && <p className="mt-2 text-xs text-red-700">{error}</p>}
    </section>
  );
}
