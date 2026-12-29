import { buildGradeCards } from "./curriculum-schema.js";

export const GRADE_3_UNITS = buildGradeCards(
  [
    { id: "unit-1", title: "Unit 1", topic: "Hello" },
    { id: "unit-2", title: "Unit 2", topic: "Our names" },
    { id: "unit-3", title: "Unit 3", topic: "Our friends" },
    { id: "unit-4", title: "Unit 4", topic: "Our bodies" },
    { id: "unit-5", title: "Unit 5", topic: "My hobbies" },
    { id: "unit-6", title: "Unit 6", topic: "Our school" },
    { id: "unit-7", title: "Unit 7", topic: "Classroom instructions" },
    { id: "unit-8", title: "Unit 8", topic: "My school things" },
    { id: "unit-9", title: "Unit 9", topic: "Colours" },
    { id: "unit-10", title: "Unit 10", topic: "Break time activities" },
    { id: "unit-11", title: "Unit 11", topic: "My family" },
    { id: "unit-12", title: "Unit 12", topic: "Jobs" },
    { id: "unit-13", title: "Unit 13", topic: "My house" },
    { id: "unit-14", title: "Unit 14", topic: "My bedroom" },
    { id: "unit-15", title: "Unit 15", topic: "At the dining table" },
    { id: "unit-16", title: "Unit 16", topic: "My pets" },
    { id: "unit-17", title: "Unit 17", topic: "Our toys" },
    { id: "unit-18", title: "Unit 18", topic: "Playing and doing" },
    { id: "unit-19", title: "Unit 19", topic: "Outdoor activities" },
    { id: "unit-20", title: "Unit 20", topic: "At the zoo" }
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
