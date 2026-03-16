# Campus Bulletin Board

A React Native / Expo demo app for posting campus announcements. Built with Firebase Authentication and Cloud Firestore.

## Features

- Email/password and anonymous sign-in
- Create, edit, and delete bulletin posts
- Category filtering (General, Academic, Events, Lost & Found)
- Optional image attachments (stored as base64 in Firestore)
- Runs on iOS, Android, and Web

## Project Structure

```
campus-bulletin/
├── app/
│   ├── (auth)/          # Login & Register screens
│   ├── (tabs)/          # Feed, Create Post, Profile tabs
│   ├── edit/[id].jsx    # Edit post screen
│   ├── post/[id].jsx    # Post detail screen
│   └── _layout.jsx      # Root layout with auth gating
├── components/
│   ├── PostCard.jsx         # Post card component
│   └── ImagePickerButton.jsx # Image picker with camera/gallery
├── config/
│   └── firebase.js      # Firebase initialization
├── constants/
│   └── theme.js         # Colors and categories
├── services/
│   └── firebase.js      # Auth + Firestore CRUD functions
└── utils/
    └── formatDate.js    # Date formatting helper
```

## Tech Stack

- **Expo SDK 52** (compatible with Expo Go)
- **Expo Router** (file-based routing with tabs)
- **Firebase Auth** (email/password + anonymous)
- **Cloud Firestore** (posts database)
- **expo-image-picker** (camera + gallery)

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer)
- [Expo Go](https://expo.dev/go) app on your phone (iOS or Android)
- A [Firebase](https://console.firebase.google.com/) project

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/Adlai-byte/campus-bulletin.git
cd campus-bulletin
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a new project (or use an existing one)
2. **Enable Authentication:**
   - Go to **Build > Authentication > Sign-in method**
   - Enable **Email/Password**
   - Enable **Anonymous** (optional)
3. **Create Cloud Firestore:**
   - Go to **Build > Firestore Database**
   - Click **Create database**
   - Choose **Start in test mode** (for development)
   - Select a region close to you
4. **Register a Web app:**
   - Go to **Project Settings > General**
   - Under "Your apps", click the **Web** icon (`</>`)
   - Register the app and copy the config values

### 4. Configure environment variables

Copy the example env file and fill in your Firebase config:

```bash
cp .env.example .env
```

Edit `.env` with your Firebase values:

```
FIREBASE_API_KEY=AIzaSy...
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
FIREBASE_MESSAGING_SENDER_ID=123456789
FIREBASE_APP_ID=1:123456789:web:abc123
```

### 5. Set up Firestore security rules

In Firebase Console, go to **Firestore > Rules** and paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /posts/{postId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null
        && request.auth.uid == resource.data.authorId;
    }
  }
}
```

Click **Publish**.

### 6. Create the Firestore composite index

The Profile page queries posts by author. You need a composite index:

1. Go to **Firestore > Indexes**
2. Click **Add Index**
3. Collection: `posts`
4. Fields: `authorId` (Ascending), `createdAt` (Descending)
5. Query scope: **Collection**
6. Click **Create**

> Alternatively, open the app, go to the Profile tab, and check the terminal — it will show a link to auto-create the index.

### 7. Run the app

**Web:**
```bash
npx expo start --web
```

**Mobile (with Expo Go):**
```bash
npx expo start
```
Scan the QR code with your phone camera (iOS) or the Expo Go app (Android).

**Mobile over tunnel (different network):**
```bash
npx expo start --tunnel
```

## Notes

- Images are stored as base64 strings directly in Firestore documents (no Firebase Storage required — works on the free Spark plan)
- Image quality is set to 0.3 to keep document sizes under Firestore's 1MB limit
- The app uses `setState` only — no external state management libraries
- Firestore test mode rules expire after 30 days. Update your rules before they expire.
