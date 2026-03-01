/**
 * useFirebaseSync — Real-time Firebase Firestore sync
 * Syncs local Zustand store ↔ Firestore
 * Handles offline-first with local persistence
 */
import { useEffect, useRef } from 'react';
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';
import { useStore, Expense } from './useStore';
import { COLLECTIONS } from '@firebase/config';

export const useFirebaseSync = () => {
  const { expenses, addExpense, deleteExpense, budgetConfig, updateBudgetConfig } =
    useStore();
  const userId = auth().currentUser?.uid;
  const isSyncing = useRef(false);

  // Sign in with Google (call this from Settings screen)
  const signInWithGoogle = async () => {
    // Requires @react-native-google-signin/google-signin
    // See README for full setup
    try {
      const { GoogleSignin } = require('@react-native-google-signin/google-signin');
      GoogleSignin.configure({
        webClientId: 'YOUR_WEB_CLIENT_ID', // from Firebase console
      });
      const { idToken } = await GoogleSignin.signIn();
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      return auth().signInWithCredential(googleCredential);
    } catch (err) {
      console.error('Google sign-in error:', err);
      throw err;
    }
  };

  const signOut = () => auth().signOut();

  // Push a new expense to Firestore
  const pushExpense = async (expense: Expense) => {
    if (!userId) return;
    try {
      await firestore()
        .collection(COLLECTIONS.expenses(userId))
        .doc(expense.id)
        .set(expense);
    } catch (err) {
      console.error('Push expense error:', err);
    }
  };

  // Delete expense from Firestore
  const removeExpense = async (id: string) => {
    if (!userId) return;
    try {
      await firestore()
        .collection(COLLECTIONS.expenses(userId))
        .doc(id)
        .delete();
    } catch (err) {
      console.error('Remove expense error:', err);
    }
  };

  // Sync budget config
  const syncConfig = async () => {
    if (!userId) return;
    try {
      await firestore()
        .collection(COLLECTIONS.users)
        .doc(userId)
        .set({ budgetConfig }, { merge: true });
    } catch (err) {
      console.error('Sync config error:', err);
    }
  };

  // Real-time listener — pull remote changes
  useEffect(() => {
    if (!userId) return;

    const unsubscribe = firestore()
      .collection(COLLECTIONS.expenses(userId))
      .orderBy('date', 'desc')
      .limit(500)
      .onSnapshot((snapshot) => {
        if (isSyncing.current) return;
        snapshot.docChanges().forEach((change) => {
          const data = change.doc.data() as Expense;
          if (change.type === 'added') {
            // Only add if not already in local store
            const existing = useStore
              .getState()
              .expenses.find((e) => e.id === data.id);
            if (!existing) {
              addExpense({ ...data, id: undefined as any });
            }
          } else if (change.type === 'removed') {
            deleteExpense(data.id);
          }
        });
      });

    return unsubscribe;
  }, [userId]);

  return {
    isAuthenticated: !!userId,
    userId,
    signInWithGoogle,
    signOut,
    pushExpense,
    removeExpense,
    syncConfig,
  };
};
