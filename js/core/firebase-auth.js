// Đường dẫn: E:\global-success-tieu-hoc-online\js\core\firebase-auth.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Thay bằng thông tin thật lấy từ Firebase Console -> Project settings
export const firebaseConfig = {
  apiKey: "AIzaSyAHOVPh1na64nPVRgWNSkSlItkpQS2Bi2c",
  authDomain: "kids-c9373.firebaseapp.com",
  projectId: "kids-c9373",
  storageBucket: "kids-c9373.firebasestorage.app",
  messagingSenderId: "862800115482",
  appId: "1:862800115482:web:f80d3292c9b20ab0d35ea3",
  measurementId: "G-WELLM9S5DC"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export async function getUserRole(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data().role || "student") : "student";
}

export function watchAuthUI(callback) {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback({ user: null, role: "guest" });
      return;
    }
    const role = await getUserRole(user.uid);
    callback({ user, role });
  });
}