import { buildGradeCards } from "./curriculum-schema.js";

export const GRADE_1_UNITS = buildGradeCards(
  [
    { id: "unit-1", title: "Unit 1", topic: "In the school playground" },
    { id: "unit-2", title: "Unit 2", topic: "In the dining room" },
    { id: "unit-3", title: "Unit 3", topic: "At the street market" },
    { id: "unit-4", title: "Unit 4", topic: "In the bedroom" },
    { id: "unit-5", title: "Unit 5", topic: "At the fish and chip shop" },
    { id: "unit-6", title: "Unit 6", topic: "In the classroom" },
    { id: "unit-7", title: "Unit 7", topic: "In the garden" },
    { id: "unit-8", title: "Unit 8", topic: "In the park" },
    { id: "unit-9", title: "Unit 9", topic: "In the shop" },
    { id: "unit-10", title: "Unit 10", topic: "At the zoo" },
    { id: "unit-11", title: "Unit 11", topic: "At the bus stop" },
    { id: "unit-12", title: "Unit 12", topic: "At the lake" },
    { id: "unit-13", title: "Unit 13", topic: "In the school canteen" },
    { id: "unit-14", title: "Unit 14", topic: "In the toy shop" },
    { id: "unit-15", title: "Unit 15", topic: "At the football match" },
    { id: "unit-16", title: "Unit 16", topic: "At home" }
  ],
  [
    {
      id: "review-1",
      title: "First Semester Review",
      vocabLabel: "Từ vựng Học kỳ 1",
      grammarLabel: "Ngữ pháp Học kỳ 1",
      mixedLabel: "Tổ hợp kiến thức"
    },
    {
      id: "review-2",
      title: "Second Semester Review",
      vocabLabel: "Từ vựng Học kỳ 2",
      grammarLabel: "Ngữ pháp Học kỳ 2",
      mixedLabel: "Tổ hợp kiến thức"
    }
  ]
);
