/**
 * Firebase Configuration
 * Replace with your Firebase project credentials from:
 * https://console.firebase.google.com → Project Settings → Your apps
 *
 * Steps to set up:
 * 1. Go to https://console.firebase.google.com
 * 2. Create new project → "FinLife"
 * 3. Add Android app → package: com.suresh.finlife
 * 4. Download google-services.json → place in project root
 * 5. Enable Firestore & Authentication (Google Sign-In)
 */

import { initializeApp, getApps } from "@react-native-firebase/app";
import auth from "@react-native-firebase/auth";
import firestore from "@react-native-firebase/firestore";

// ⚠️ Replace with your actual config from Firebase Console
const firebaseConfig = {
	apiKey: "AIzaSyAWs_4ap3n78J7s5lHCDlD1-PkQ2aiIQfc",
	authDomain: "skay-66630.firebaseapp.com",
	projectId: "skay-66630",
	storageBucket: "skay-66630.firebasestorage.app",
	messagingSenderId: "789078176689",
	appId: "1:789078176689:web:188079ecac071672c70390",
};

// Initialize Firebase (only once)
if (getApps().length === 0) {
	initializeApp(firebaseConfig);
}

export { firestore, auth };

// Firestore collection references
export const COLLECTIONS = {
	users: "users",
	expenses: (userId: string) => `users/${userId}/expenses`,
	budgetConfig: (userId: string) => `users/${userId}/config`,
};
