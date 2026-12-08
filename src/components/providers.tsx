"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";

type TextDirection = "ltr" | "rtl";

interface DirectionContextValue {
  dir: TextDirection;
  toggleDirection: () => void;
  setDirection: (dir: TextDirection) => void;
}

const DirectionContext = React.createContext<DirectionContextValue>({
  dir: "ltr",
  toggleDirection: () => undefined,
  setDirection: () => undefined,
});

export function useDirection(): DirectionContextValue {
  return React.useContext(DirectionContext);
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const [dir, setDir] = React.useState<TextDirection>("ltr");

  React.useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = dir === "rtl" ? "ar" : "en";
  }, [dir]);

  const toggleDirection = React.useCallback(() => {
    setDir((prev) => (prev === "ltr" ? "rtl" : "ltr"));
  }, []);

  return (
    <DirectionContext.Provider value={{ dir, toggleDirection, setDirection: setDir }}>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster position="bottom-right" richColors closeButton />
      </QueryClientProvider>
    </DirectionContext.Provider>
  );
}
