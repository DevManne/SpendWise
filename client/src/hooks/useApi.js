import { useCallback, useEffect, useState } from 'react';
import api, { errorText } from '../services/api';
export default function useApi(url, params) {
  const [state, setState] = useState({});
  const [version, setVersion] = useState(0);
  const query = new URLSearchParams(Object.entries(params ?? {}).filter(([, v]) => v !== '')).toString();
  const key = query ? `${url}?${query}` : url;
  useEffect(() => {
    let stale = false;
    api.get(key)
      .then((res) => { if (!stale) setState({ key, data: res.data.data }); })
      .catch((e) => { if (!stale) setState({ key, error: errorText(e) }); });
    return () => { stale = true; };
  }, [key, version]);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...(state.key === key ? state : {}), reload };
}
