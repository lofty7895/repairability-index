import { useCallback, useEffect, useRef, useState } from "react";
import { checkHealth } from "../services/api";

export type BackendStatus = "checking" | "online" | "offline";

export function useBackendStatus() {
  const [status, setStatus] = useState<BackendStatus>("checking");
  const requestId = useRef(0);

  const check = useCallback(async () => {
    const current = ++requestId.current;
    setStatus("checking");
    try {
      await checkHealth();
      if (requestId.current === current) setStatus("online");
    } catch {
      if (requestId.current === current) setStatus("offline");
    }
  }, []);

  useEffect(() => {
    void check();
    return () => {
      requestId.current += 1;
    };
  }, [check]);

  return { status, check };
}
