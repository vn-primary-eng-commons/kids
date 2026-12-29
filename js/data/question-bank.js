/**
 * Kho câu hỏi mẫu & cơ chế sinh câu hỏi dự phòng theo từng Khối / Unit / Nhánh kiến thức.
 * Sau này bạn chỉ cần nạp thêm dữ liệu JSON cho từng Unit vào đây.
 */
const SAMPLE_BANK = {
  "5_unit-1_vocab": [
    {
      prompt: "What does 'dolphin' mean in Vietnamese?",
      hint: "Unit 1: All about me! • Từ vựng",
      options: ["Cá heo", "Cá mập", "Chim cánh cụt", "Gấu trúc"],
      answerIndex: 0
    },
    {
      prompt: "Which word means 'màu hồng'?",
      hint: "Unit 1: All about me! • Từ vựng",
      options: ["Yellow", "Pink", "Green", "Purple"],
      answerIndex: 1
    },
    {
      prompt: "Choose the correct spelling of 'bánh sandwich':",
      hint: "Unit 1: All about me! • Từ vựng",
      options: ["sanwich", "sandwitch", "sandwich", "sandwish"],
      answerIndex: 2
    }
  ],
  "5_unit-1_grammar": [
    {
      prompt: "Complete the sentence: 'Where ___ you from?' — 'I'm from Viet Nam.'",
      hint: "Unit 1: All about me! • Ngữ pháp",
      options: ["is", "am", "are", "do"],
      answerIndex: 2
    },
    {
      prompt: "What's your favourite sport? — '___ favourite sport is football.'",
      hint: "Unit 1: All about me! • Ngữ pháp",
      options: ["I", "My", "Me", "Mine"],
      answerIndex: 1
    }
  ],
  "5_unit-5_vocab": [
    {
      prompt: "A person who flies a plane is a ___.",
      hint: "Unit 5: My future job • Từ vựng",
      options: ["doctor", "teacher", "pilot", "firefighter"],
      answerIndex: 2
    },
    {
      prompt: "A person who grows flowers and trees is a ___.",
      hint: "Unit 5: My future job • Từ vựng",
      options: ["gardener", "writer", "reporter", "dentist"],
      answerIndex: 0
    }
  ]
};

export function getQuestionsForSession({ grade, unitTitle, unitTopic, unitId, branchKey, branchLabel }) {
  const exactKey = `${grade}_${unitId}_${branchKey}`;
  if (SAMPLE_BANK[exactKey]) {
    return SAMPLE_BANK[exactKey];
  }

  // Bộ câu hỏi khung mẫu tự động theo đúng Unit & chủ đề khi chưa nhập file JSON riêng
  const topicText = unitTopic ? ` (${unitTopic})` : "";
  return [
    {
      prompt: `[Lớp ${grade} - ${unitTitle}${topicText}] Câu hỏi mẫu 1 cho mục "${branchLabel}"`,
      hint: "Khung luyện tập đã sẵn sàng — bạn có thể gắn bộ câu hỏi JSON riêng của Unit này vào js/data/question-bank.js",
      options: ["Đáp án A (Đúng)", "Đáp án B", "Đáp án C", "Đáp án D"],
      answerIndex: 0
    },
    {
      prompt: `[Lớp ${grade} - ${unitTitle}${topicText}] Câu hỏi mẫu 2 cho mục "${branchLabel}"`,
      hint: "Hỗ trợ chọn đáp án nhanh bằng chuột, cảm ứng hoặc phím 1-4",
      options: ["Phương án 1", "Phương án 2 (Đúng)", "Phương án 3", "Phương án 4"],
      answerIndex: 1
    }
  ];
}
