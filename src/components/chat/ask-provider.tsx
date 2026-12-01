"use client";

import { startTransition, useEffect, useRef, useState, type RefObject } from "react";

import { AskContext, type AskState } from "@/hooks/use-ask";

type AskProviderProps = { children: React.ReactNode };

function useFocusReturn(open: boolean, launcherRef: RefObject<HTMLButtonElement | null>) {
  const requested = useRef(false);
  useEffect(() => {
    if (!open && requested.current) {
      requested.current = false;
      launcherRef.current?.focus();
    }
  }, [open, launcherRef]);

  return () => {
    requested.current = true;
  };
}

function useEscape(open: boolean, close: () => void) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };

    if (open) {
      document.addEventListener("keydown", onKeyDown);
    }

    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);
}

function useQuestionQueue() {
  const pending = useRef<string[]>([]);
  const receiver = useRef<((text: string) => void) | null>(null);

  function queue(text: string) {
    if (receiver.current) {
      receiver.current(text);
    } else {
      pending.current.push(text);
    }
  }

  function subscribe(receive: (text: string) => void) {
    receiver.current = receive;

    for (const text of pending.current.splice(0)) {
      receive(text);
    }

    return () => {
      receiver.current = null;
    };
  }

  return { queue, subscribe };
}

function usePanel() {
  const [open, setOpen] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useFocusReturn(open, launcherRef);

  // Commit hiding with navigation so its transition morphs the panel into the launcher.
  const hide = () => {
    startTransition(() => {
      setOpen(false);
    });
  };

  const close = () => {
    returnFocus();
    setOpen(false);
  };

  useEscape(open, close);

  return { open, setOpen, launcherRef, hide, close };
}

/**
 * Lightweight layout state; the chat only mounts after reader intent. The
 * React Compiler memoizes the actions and the context value.
 */
export function AskProvider({ children }: AskProviderProps) {
  const { open, setOpen, launcherRef, hide, close } = usePanel();
  const [activated, setActivated] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { queue, subscribe } = useQuestionQueue();

  const preload = () => {
    setActivated(true);
  };

  const show = () => {
    setActivated(true);
    setOpen(true);
  };

  const ask = (question: string) => {
    queue(question);
    show();
  };

  const state: AskState = {
    open,
    activated,
    isLoading,
    launcherRef,
    inputRef,
    ask,
    show,
    close,
    hide,
    preload,
    subscribe,
    setLoading,
  };

  return <AskContext value={state}>{children}</AskContext>;
}
