import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType, PRIMARY_ADMIN_EMAIL } from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthError(null);

      if (!currentUser) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      if (!currentUser.emailVerified) {
        setIsAdmin(false);
        setAuthError('Your Google account email must be verified to access the admin console.');
        setLoading(false);
        return;
      }

      const isPrimary = currentUser.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase();

      if (isPrimary) {
        try {
          const adminRef = doc(db, 'admins', currentUser.uid);
          const existing = await getDoc(adminRef);
          if (!existing.exists()) {
            await setDoc(adminRef, {
              uid: currentUser.uid,
              email: currentUser.email,
              name: currentUser.displayName || 'Furniture Vibe Admin',
              role: 'super_admin',
              createdAt: serverTimestamp(),
            });
          }
          setIsAdmin(true);
        } catch (err) {
          console.error('Admin verification error:', err);
          setIsAdmin(isPrimary);
        } finally {
          setLoading(false);
        }
        return;
      }

      // Non-primary user: check /admins/{uid} strictly
      try {
        const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
        if (adminDoc.exists()) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
          setAuthError('Access restricted. Only the authorized Furniture Vibe administrator can sign in.');
        }
      } catch {
        setIsAdmin(false);
        setAuthError('Access restricted. Only the authorized Furniture Vibe administrator can sign in.');
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const cred = await signInWithPopup(auth, provider);
      if (cred.user.email?.toLowerCase() !== PRIMARY_ADMIN_EMAIL.toLowerCase()) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', cred.user.uid));
          if (!adminSnap.exists()) {
            await signOut(auth);
            setAuthError('Unauthorized Google account. Only the designated administrator is permitted.');
          }
        } catch {
          await signOut(auth);
          setAuthError('Unauthorized Google account. Only the designated administrator is permitted.');
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      setAuthError(msg);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setIsAdmin(false);
  };

  const getIdToken = async () => {
    if (!auth.currentUser) return null;
    try {
      return await auth.currentUser.getIdToken();
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, 'auth/token');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        loading,
        authError,
        signInWithGoogle,
        logout,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
