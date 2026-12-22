import { useSyncExternalStore } from "react";
import { getHistoryServerSnapshot, getHistorySnapshot, subscribeHistory } from "../services/history";

export function useHistory() {
  return useSyncExternalStore(subscribeHistory, getHistorySnapshot, getHistoryServerSnapshot);
}
