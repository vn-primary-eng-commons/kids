// Đường dẫn: E:\global-success-tieu-hoc-online\functions\index.js
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

exports.redeemTeacherCode = onCall({ region: "asia-southeast1" }, async (request) => {
  // 1. Bắt buộc đã đăng nhập
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Bạn cần đăng nhập trước khi nhập mã kích hoạt.");
  }

  const uid = request.auth.uid;
  const rawCode = String(request.data?.code || "").trim().toUpperCase();
  if (!rawCode || rawCode.length < 4) {
    throw new HttpsError("invalid-argument", "Mã kích hoạt không hợp lệ.");
  }

  const codeRef = db.collection("activation_codes").doc(rawCode);
  const userRef = db.collection("users").doc(uid);

  // 2. Chạy Transaction để tránh 2 người dùng vượt quá số lượt cùng lúc
  return await db.runTransaction(async (tx) => {
    const codeSnap = await tx.get(codeRef);
    if (!codeSnap.exists) {
      throw new HttpsError("not-found", "Không tìm thấy mã kích hoạt này.");
    }

    const codeData = codeSnap.data();
    if (!codeData.active) {
      throw new HttpsError("failed-precondition", "Mã kích hoạt đã bị khóa.");
    }

    const maxUses = Number(codeData.maxUses || 1);
    const usedCount = Number(codeData.usedCount || 0);
    if (usedCount >= maxUses) {
      throw new HttpsError("resource-exhausted", "Mã kích hoạt đã hết lượt sử dụng.");
    }

    if (codeData.expiresAt && codeData.expiresAt.toDate() < new Date()) {
      throw new HttpsError("deadline-exceeded", "Mã kích hoạt đã hết hạn.");
    }

    const targetRole = codeData.roleTarget === "admin" ? "teacher" : (codeData.roleTarget || "teacher");

    // 3. Tăng số lượt dùng & nâng quyền tài khoản
    tx.update(codeRef, { usedCount: usedCount + 1 });
    tx.set(
      userRef,
      {
        role: targetRole,
        activatedCode: rawCode,
        activatedAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    return { ok: true, role: targetRole, message: "Kích hoạt thành công! Bạn đã mở khóa Game Studio." };
  });
});