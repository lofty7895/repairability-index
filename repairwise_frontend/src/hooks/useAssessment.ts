import { useCallback, useEffect, useState } from "react";
import type { Assessment } from "../types/api";
import { ApiError, getAssessment, toApiError } from "../services/api";

interface AssessmentState {
  assessment: Assessment | null;
  loading: boolean;
  error: ApiError | null;
}

const MAX_POLLS = 40;
const POLL_INTERVAL_MS = 2500;

export function useAssessment(assessmentId: string | undefined) {
  const [state, setState] = useState<AssessmentState>({
    assessment: null,
    loading: Boolean(assessmentId),
    error: null,
  });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!assessmentId) {
      setState({ assessment: null, loading: false, error: null });
      return;
    }

    let cancelled = false;
    let pollTimer: number | undefined;
    let polls = 0;
    const controller = new AbortController();

    setState((previous) => ({ assessment: previous.assessment, loading: true, error: null }));

    const load = async (isPoll: boolean) => {
      try {
        const result = await getAssessment(assessmentId, controller.signal);
        if (cancelled) return;

        if (result.isPending && polls < MAX_POLLS) {
          polls += 1;
          pollTimer = window.setTimeout(() => {
            void load(true);
          }, POLL_INTERVAL_MS);
          return;
        }

        setState({ assessment: result, loading: false, error: null });
      } catch (error) {
        if (cancelled) return;
        const apiError = toApiError(error, "We could not load this assessment.");
        if (apiError.isAborted) return;
        setState({ assessment: null, loading: false, error: apiError });
      } finally {
        if (!isPoll && cancelled) {
          controller.abort();
        }
      }
    };

    void load(false);

    return () => {
      cancelled = true;
      controller.abort();
      if (pollTimer !== undefined) window.clearTimeout(pollTimer);
    };
  }, [assessmentId, reloadKey]);

  const retry = useCallback(() => {
    setReloadKey((value) => value + 1);
  }, []);

  return { ...state, retry };
}
