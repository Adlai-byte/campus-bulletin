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
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";

import { auth, db, storage } from "../config/firebase";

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
// CLOUD STORAGE
// ============================================================

export async function uploadPostImage(postId, imageUri) {
  const response = await fetch(imageUri);
  const blob = await response.blob();

  const imageRef = ref(storage, `post-images/${postId}/image.jpg`);
  await uploadBytes(imageRef, blob);

  return getDownloadURL(imageRef);
}

export async function deletePostImage(postId) {
  const imageRef = ref(storage, `post-images/${postId}/image.jpg`);
  try {
    await deleteObject(imageRef);
  } catch (error) {
    // Image may not exist — ignore "object-not-found" errors
    if (error.code !== "storage/object-not-found") {
      throw error;
    }
  }
}

// ============================================================
// FIRESTORE — POSTS
// ============================================================

const POSTS_COLLECTION = "posts";

export async function createPost(postData, imageUri) {
  const user = getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  // Generate document ID upfront so we can use it for image upload
  const postRef = doc(collection(db, POSTS_COLLECTION));
  const postId = postRef.id;

  let imageUrl = null;
  if (imageUri) {
    imageUrl = await uploadPostImage(postId, imageUri);
  }

  await setDoc(postRef, {
    ...postData,
    imageUrl,
    authorId: user.uid,
    authorEmail: user.isAnonymous ? "Anonymous" : user.email,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return postId;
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

export async function updatePost(id, data, newImageUri) {
  const user = getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  const postRef = doc(db, POSTS_COLLECTION, id);
  const postSnap = await getDoc(postRef);

  if (!postSnap.exists()) throw new Error("Post not found");
  if (postSnap.data().authorId !== user.uid) throw new Error("Not authorized");

  let imageUrl = data.imageUrl;
  const hadImage = postSnap.data().imageUrl;

  // If a new image was selected, upload it (replaces old one at same path)
  if (newImageUri) {
    imageUrl = await uploadPostImage(id, newImageUri);
  }

  // If the image was removed (had one before, now null), clean up storage
  if (hadImage && !imageUrl && !newImageUri) {
    await deletePostImage(id);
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

  // Delete associated image if exists
  if (postSnap.data().imageUrl) {
    await deletePostImage(id);
  }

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
