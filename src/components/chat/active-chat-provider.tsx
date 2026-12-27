"use client";

import { Chat } from "@ai-sdk/react";
import { DefaultChatTransport, type ChatTransport } from "ai";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { useAsk } from "@/hooks/use-ask";
import { ActiveChatContext, isAnswering, isFull } from "@/hooks/use-active-chat";
import type { ChatMessage } from "@/lib/types";
import { fetchWithErrorHandlers } from "@/lib/chat-fetch";

const askTransport = () =>
  new DefaultChatTransport<ChatMessage>({ api: "/api/chat", fetch: fetchWithErrorHandlers });

// Client-only mounting lets the SDK safely generate its default random chat ID.
function createChat(transport: ChatTransport<ChatMessage>) {
  return new Chat<ChatMessage>({ transport });
}

function useQueuedQuestions(
  send: (text: string, options?: SendOptions) => boolean,
  setInput: (update: (draft: string) => string) => void,
) {
  const { subscribe } = useAsk();

  const receiveQuestion = useEffectEvent((text: string) => {
    // A question from the page is not the reader's draft: keep a typed draft either way.
    if (!send(text, { clearInput: false })) {
      setInput((draft) => (draft.trim() === "" ? text : draft));
    }
  });

  useEffect(
    () =>
      subscribe((text) => {
        receiveQuestion(text);
      }),
    [subscribe],
  );
}

type SendOptions = {
  /** Clear the question box after a successful send. Defaults to true. */
  clearInput?: boolean;
};

type ProviderProps = {
  children: React.ReactNode;
  /** Where questions go; the Ask API route unless a test scripts the answers. */
  transport?: ChatTransport<ChatMessage>;
};

/** Mounted once on the client and retained by the root layout across navigation. */
export function ActiveChatProvider({ children, transport = askTransport() }: ProviderProps) {
  const [chat, setChat] = useState(() => createChat(transport));
  const sending = useRef<Chat<ChatMessage> | null>(null);
  const [input, setInput] = useState("");

  const clearChat = () => {
    chat.stop().catch(() => null);
    setChat(createChat(transport));
  };

  const send = (text: string, { clearInput = true }: SendOptions = {}) => {
    const question = text.trim();

    if (
      question === "" ||
      sending.current === chat ||
      isAnswering(chat.status) ||
      isFull(chat.messages)
    ) {
      return false;
    }

    // The SDK sets its status asynchronously. Reserve this chat before a second queued send.
    sending.current = chat;
    chat
      .sendMessage({ text: question })
      .catch(() => null)
      .finally(() => {
        if (sending.current === chat) {
          sending.current = null;
        }
      });

    if (clearInput) {
      setInput("");
    }

    return true;
  };

  useQueuedQuestions(send, setInput);

  return (
    <ActiveChatContext value={{ chat, clearChat, input, setInput, send }}>
      {children}
    </ActiveChatContext>
  );
}
