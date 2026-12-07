import { createContext, useContext, useState, useEffect } from "react";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../../firebase/config";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Keep currentUser in sync with Firebase's auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const register = async (fullName, email, password, role) => {
    const { user } = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    await updateProfile(user, { displayName: fullName.trim() });

    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      displayName: fullName.trim(),
      email: email.trim(),
      role,
      createdAt: serverTimestamp(),
    });

    return user;
  };

  const login = async (email, password) => {
    const { user } = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );
    return user;
  };

  const logout = async () => {
    await signOut(auth);
  };

  const value = {
    currentUser,
    loading,
    register,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
