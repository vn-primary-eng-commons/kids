/**
 * Game Registry - Trung tâm đăng ký & điều phối các Mini-game tương tác
 * Dữ liệu (từ vựng / mẫu câu / câu hỏi) được tách rời khỏi giao diện trò chơi.
 * Khi thêm game mới (Hangman, Crossword, Lottery, Duck Race, Tug of War...),
 * chỉ cần tạo file HTML trong /games/ và khai báo thêm 1 object tại đây.
 */
window.GAME_REGISTRY = Object.freeze([
  {
    id: "race-game",
    title: "Treasure Hunt (Board Game)",
    icon: "🏴‍☠️",
    category: "sentence", // vocab | sentence | both
    skillLabel: "Mẫu câu & Ngữ pháp",
    players: "2 Đội (Mèo & Chuột)",
    file: "games/race-game.html",
    status: "ready", // ready | coming-soon
    badge: "Sẵn sàng",
    description: "Đổ xúc xắc, vượt chướng ngại vật kho báu bằng cách trả lời điền từ, trắc nghiệm & sắp xếp câu."
  },
  {
    id: "supermarket-quiz",
    title: "Supermarket Quiz (4 Đội Bấm Chuông)",
    icon: "🛒",
    category: "both",
    skillLabel: "Từ vựng & Mẫu câu",
    players: "4 Đội thi đấu",
    file: "games/supermarket-quiz.html",
    status: "ready",
    badge: "Sẵn sàng",
    description: "Game bấm chuông giành quyền trả lời cho 4 đội, hỗ trợ trắc nghiệm, Đúng/Sai & điền khuyết."
  },
  {
    id: "memory-match",
    title: "Memory Match (Lật Thẻ Hình - Chữ)",
    icon: "🃏",
    category: "vocab",
    skillLabel: "Từ vựng & Phát âm",
    players: "2 Đội (Team A & B)",
    file: "games/memory-match.html",
    status: "ready",
    badge: "Sẵn sàng",
    description: "Lật cặp thẻ hình ảnh - từ vựng tương ứng, tự động đọc phát âm chuẩn tiếng Anh."
  },
  {
    id: "music-box",
    title: "Music Box (Passing The Ball)",
    icon: "🎵",
    category: "both",
    skillLabel: "Hoạt náo lớp học",
    players: "Cả lớp",
    file: "games/music-box.html",
    status: "ready",
    badge: "Sẵn sàng",
    description: "Phát nhạc ngẫu nhiên dừng 5–15 giây để học sinh chuyền bóng và trả lời câu hỏi."
  },
  {
    id: "hangman",
    title: "Hangman (Đoán Chữ Bí Ẩn)",
    icon: "🔤",
    category: "vocab",
    skillLabel: "Đánh vần Từ vựng",
    players: "Cá nhân / 2 Đội",
    file: "games/hangman.html",
    status: "coming-soon",
    badge: "Lộ trình tiếp theo",
    description: "Đoán từng chữ cái qua gợi ý nghĩa tiếng Việt / hình ảnh trước khi hết lượt."
  },
  {
    id: "crossword",
    title: "Crossword Puzzle (Ô Chữ Thông Minh)",
    icon: "🧩",
    category: "vocab",
    skillLabel: "Từ vựng theo Unit",
    players: "Cá nhân / Nhóm",
    file: "games/crossword.html",
    status: "coming-soon",
    badge: "Lộ trình tiếp theo",
    description: "Giải ô chữ hàng ngang & hàng dọc từ ngân hàng từ vựng từng Unit."
  },
  {
    id: "lottery",
    title: "Lucky Lottery (Vòng Quay / Rút Thăm May Mắn)",
    icon: "🎰",
    category: "both",
    skillLabel: "Từ vựng & Mẫu câu",
    players: "Cả lớp / Chia đội",
    file: "games/lottery.html",
    status: "coming-soon",
    badge: "Lộ trình tiếp theo",
    description: "Quay số ngẫu nhiên chọn câu hỏi hoặc điểm thưởng bất ngờ cho học sinh."
  },
  {
    id: "duck-race",
    title: "Duck Race (Đua Vịt Về Đích)",
    icon: "🦆",
    category: "both",
    skillLabel: "Phản xạ nhanh",
    players: "Nhiều đội",
    file: "games/duck-race.html",
    status: "coming-soon",
    badge: "Lộ trình tiếp theo",
    description: "Trả lời đúng từ vựng hoặc mẫu câu để chú vịt của đội bứt tốc về đích."
  },
  {
    id: "tug-of-war",
    title: "Tug of War (Kéo Co Đối Kháng)",
    icon: "🪢",
    category: "sentence",
    skillLabel: "Mẫu câu & Ngữ pháp",
    players: "2 Đội đối kháng",
    file: "games/tug-of-war.html",
    status: "coming-soon",
    badge: "Lộ trình tiếp theo",
    description: "Hai đội trả lời nhanh câu hỏi để kéo dây thừng về phía đội mình."
  }
]);
