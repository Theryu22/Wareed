import { useEffect, useState } from 'react';
import { ref, onValue, query, orderByChild, equalTo } from 'firebase/database';
import { database } from '../firebase/firebaseConfig';

export default function useLiveList(path, field, value) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!path || (field && !value)) {
      setRows([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    const base = ref(database, path);
    const source = field ? query(base, orderByChild(field), equalTo(value)) : base;
    return onValue(source, snapshot => {
      const next = [];
      snapshot.forEach(child => { next.push({ ...child.val(), id: child.key }); });
      setRows(next);
      setLoading(false);
      setRefreshing(false);
      setError(false);
    }, () => {
      setRows([]);
      setError(true);
      setLoading(false);
      setRefreshing(false);
    });
  }, [path, field, value, revision]);

  function refresh() {
    setRefreshing(true);
    setRevision(n => n + 1);
  }
  return { rows, loading, error, refreshing, refresh };
}
