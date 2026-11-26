"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

type BooksyOpenFn = () => void;

type BooksyContextValue = Readonly<{
  openBooksy: () => void;
  booksyReady: boolean;
  /** BooksyWidget registers its open handler here. */
  registerBooksyOpen: (open: BooksyOpenFn | null, ready: boolean) => void;
}>;

const BooksyContext = createContext<BooksyContextValue | null>(null);

export function BooksyProvider({ children }: { children: ReactNode }) {
  const openRef = useRef<BooksyOpenFn | null>(null);
  const [booksyReady, setBooksyReady] = useState(false);

  const registerBooksyOpen = useCallback(
    (open: BooksyOpenFn | null, ready: boolean) => {
      openRef.current = open;
      setBooksyReady(Boolean(open) && ready);
    },
    [],
  );

  const openBooksy = useCallback(() => {
    openRef.current?.();
  }, []);

  const value = useMemo(
    () => ({ openBooksy, booksyReady, registerBooksyOpen }),
    [booksyReady, openBooksy, registerBooksyOpen],
  );

  return (
    <BooksyContext.Provider value={value}>{children}</BooksyContext.Provider>
  );
}

export function useBooksy(): BooksyContextValue {
  const ctx = useContext(BooksyContext);
  if (!ctx) {
    throw new Error("useBooksy must be used within BooksyProvider");
  }
  return ctx;
}
