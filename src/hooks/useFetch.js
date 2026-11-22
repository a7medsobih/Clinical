// Loads data from the API and gives back { data, loading, error, reload }.
// Example: const { data, loading, error, reload } = useFetch("/appointments/me");
// Pass null as the url to wait (nothing is loaded).
import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "@/services/api";

export function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    if (!url) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(url);
      setData(res.data.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, setData, loading, error, reload };
}
