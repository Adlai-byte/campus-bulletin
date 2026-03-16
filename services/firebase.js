import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../config/firebase";

// ============================================================
// AUTH
// ============================================================

export function registerUser(email, password) {
  return createUserWithEmailAndPassword(auth, email, password);
}

export function loginUser(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function loginAnonymously() {
  return signInAnonymously(auth);
}

export function logoutUser() {
  return signOut(auth);
}

export function getCurrentUser() {
  return auth.currentUser;
}

export function subscribeToAuthChanges(callback) {
  return onAuthStateChanged(auth, callback);
}

// ============================================================
// FIRESTORE — POSTS
// ============================================================

const POSTS_COLLECTION = "posts";

export async function createPost(postData, imageBase64) {
  const user = getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  const postRef = doc(collection(db, POSTS_COLLECTION));

  await setDoc(postRef, {
    ...postData,
    imageUrl: imageBase64 || null,
    authorId: user.uid,
    authorEmail: user.isAnonymous ? "Anonymous" : user.email,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return postRef.id;
}

export async function getPosts() {
  const q = query(
    collection(db, POSTS_COLLECTION),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getPost(id) {
  const docRef = doc(db, POSTS_COLLECTION, id);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) throw new Error("Post not found");
  return { id: docSnap.id, ...docSnap.data() };
}

export async function updatePost(id, data, newImageBase64) {
  const user = getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  const postRef = doc(db, POSTS_COLLECTION, id);
  const postSnap = await getDoc(postRef);

  if (!postSnap.exists()) throw new Error("Post not found");
  if (postSnap.data().authorId !== user.uid) throw new Error("Not authorized");

  let imageUrl = data.imageUrl;

  // If a new image was provided, use it
  if (newImageBase64) {
    imageUrl = newImageBase64;
  }

  await updateDoc(postRef, {
    ...data,
    imageUrl,
    updatedAt: serverTimestamp(),
  });
}

export async function deletePost(id) {
  const user = getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  const postRef = doc(db, POSTS_COLLECTION, id);
  const postSnap = await getDoc(postRef);

  if (!postSnap.exists()) throw new Error("Post not found");
  if (postSnap.data().authorId !== user.uid) throw new Error("Not authorized");

  await deleteDoc(postRef);
}

export async function getMyPosts() {
  const user = getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  const q = query(
    collection(db, POSTS_COLLECTION),
    where("authorId", "==", user.uid),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}
