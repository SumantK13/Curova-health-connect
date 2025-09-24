import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { db } from '../config/firebase';
import { doc, getDoc } from 'firebase/firestore';

const UserContext = createContext(null);

export function useUser() {
  return useContext(UserContext);
}

export function UserProvider({ children }) {
  const { currentUser } = useAuth();
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isCancelled = false;

    const fetchRole = async () => {
      if (!currentUser) {
        if (!isCancelled) {
          setRole(null);
          setLoading(false);
        }
        return;
      }
      setLoading(true);
      try {
        const snap = await getDoc(doc(db, 'users', currentUser.uid));
        if (!isCancelled) {
          if (snap.exists()) {
            const data = snap.data();
            setRole(data.role || 'Patient');
          } else {
            setRole(null);
          }
        }
      } catch (e) {
        console.error('Failed to fetch user role:', e);
        if (!isCancelled) setRole(null);
      } finally {
        if (!isCancelled) setLoading(false);
      }
    };

    fetchRole();

    return () => {
      isCancelled = true;
    };
  }, [currentUser]);

  const value = useMemo(() => ({
    user: currentUser,
    role,
    loading
  }), [currentUser, role, loading]);

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}


