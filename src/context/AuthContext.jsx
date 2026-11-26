
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  onIdTokenChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendEmailVerification,
  updateProfile,
  signOut,
  getIdTokenResult,
} from "firebase/auth";

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { auth, db } from "../services/firebase";

const AuthContext = createContext();

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account",
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Create or update a public member record.
  const ensurePublicMember = async (user) => {
    if (!user) return;

    const memberRef = doc(db, "publicMembers", user.uid);
    const memberSnapshot = await getDoc(memberRef);

    const username = user.displayName || "Archive Member";

    if (memberSnapshot.exists()) {
      await setDoc(
        memberRef,
        {
          uid: user.uid,
          username,
          photoURL: user.photoURL || null,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      return;
    }

    // Count this user's existing submissions for initial setup.
    const submissionsQuery = query(
      collection(db, "encounters"),
      where("submittedBy", "==", user.uid)
    );

    const submissionsSnapshot = await getDocs(submissionsQuery);

    await setDoc(memberRef, {
      uid: user.uid,
      username,
      photoURL: user.photoURL || null,
      createdAt: serverTimestamp(),
      submissionCount: submissionsSnapshot.size,
    });
  };

  // Monitor authentication and administrator permissions.
  useEffect(() => {
    const unsubscribe = onIdTokenChanged(
      auth,
      async (currentUser) => {
        setUser(currentUser);

        if (!currentUser) {
          setIsAdmin(false);
          setLoading(false);
          return;
        }

        try {
          const tokenResult = await getIdTokenResult(currentUser);

          setIsAdmin(tokenResult.claims.admin === true);

          // Ensure existing accounts also appear in the directory.
          await ensurePublicMember(currentUser);
        } catch (error) {
          console.error(
            "Unable to update account information:",
            error
          );
        } finally {
          setLoading(false);
        }
      }
    );

    return unsubscribe;
  }, []);

  // Create a private Firestore profile for new users.
  const createUserProfile = async (user, username) => {
    const userRef = doc(db, "users", user.uid);
    const profile = await getDoc(userRef);

    if (!profile.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        username: username || user.displayName || "Archive Member",
        email: user.email,
        photoURL: user.photoURL || null,
        createdAt: serverTimestamp(),
      });
    }

    await ensurePublicMember(user);
  };

  // Register with email and password.
  const registerWithEmail = async (username, email, password) => {
    const result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(result.user, {
      displayName: username,
    });

    await createUserProfile(result.user, username);
    await sendEmailVerification(result.user);

    return result;
  };

  // Email login.
  const loginWithEmail = async (email, password) => {
    const result = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    await ensurePublicMember(result.user);

    return result;
  };

  // Google login.
  const loginWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);

    await createUserProfile(result.user);

    return result;
  };

  // Force-refresh administrator permissions.
  const refreshAdminClaims = async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      setIsAdmin(false);
      return false;
    }

    try {
      const tokenResult = await getIdTokenResult(currentUser, true);
      const adminStatus = tokenResult.claims.admin === true;

      setIsAdmin(adminStatus);

      return adminStatus;
    } catch (error) {
      console.error(
        "Unable to refresh administrator claims:",
        error
      );

      setIsAdmin(false);
      return false;
    }
  };

  // Logout.
  const logout = () => {
    return signOut(auth);
  };

  // Update username in private and public profiles.
  const updateUsername = async (newUsername) => {
    const username = newUsername.trim();

    if (username.length < 3 || username.length > 30) {
      throw new Error(
        "Username must be between 3 and 30 characters."
      );
    }

    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error("You must be signed in.");
    }

    await updateProfile(currentUser, {
      displayName: username,
    });

    await updateDoc(doc(db, "users", currentUser.uid), {
      username,
    });

    await setDoc(
      doc(db, "publicMembers", currentUser.uid),
      {
        uid: currentUser.uid,
        username,
        photoURL: currentUser.photoURL || null,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    setUser(currentUser);
  };

  const value = {
    user,
    isAdmin,
    loading,
    registerWithEmail,
    loginWithEmail,
    loginWithGoogle,
    logout,
    updateUsername,
    refreshAdminClaims,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
