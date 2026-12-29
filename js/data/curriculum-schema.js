/**
 * Định nghĩa chuẩn cấu trúc chương trình Global Success từ Lớp 1 đến Lớp 5.
 * Mỗi khối lớp gồm danh sách các Unit và các thẻ Review học kỳ.
 */

export const GRADES_META = [
  { grade: 1, label: "Lớp 1", subtitle: "Chọn chủ đề bên dưới để mở giao diện luyện tập toàn màn hình" },
  { grade: 2, label: "Lớp 2", subtitle: "Chọn chủ đề bên dưới để mở giao diện luyện tập toàn màn hình" },
  { grade: 3, label: "Lớp 3", subtitle: "Chọn chủ đề bên dưới để mở giao diện luyện tập toàn màn hình" },
  { grade: 4, label: "Lớp 4", subtitle: "Chọn chủ đề bên dưới để mở giao diện luyện tập toàn màn hình" },
  { grade: 5, label: "Lớp 5", subtitle: "Chọn chủ đề bên dưới để mở giao diện luyện tập toàn màn hình" }
];

/**
 * Tạo danh sách thẻ chuẩn cho 1 khối lớp (gồm các Unit + thẻ Review học kỳ)
 */
export function buildGradeCards(unitsList, reviewsList = []) {
  const unitCards = unitsList.map((u) => ({
    id: u.id,
    type: "unit",
    title: u.title,
    topic: u.topic || "",
    unlocked: u.unlocked !== false,
    branches: [
      { key: "vocab", icon: "📋", label: "Từ vựng" },
      { key: "grammar", icon: "💡", label: "Ngữ pháp" },
      { key: "lesson", icon: "📖", label: "Bài học" }
    ]
  }));

  const reviewCards = reviewsList.map((r) => ({
    id: r.id,
    type: "review",
    title: r.title,
    topic: r.topic || "",
    unlocked: r.unlocked !== false,
    branches: [
      { key: "vocab", icon: "📋", label: r.vocabLabel || "Từ vựng Học kỳ" },
      { key: "grammar", icon: "💡", label: r.grammarLabel || "Ngữ pháp Học kỳ" },
      { key: "lesson", icon: "📑", label: r.mixedLabel || "Tổ hợp kiến thức" }
    ]
  }));

  return [...unitCards, ...reviewCards];
}
