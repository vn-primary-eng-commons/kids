import { buildGradeCards } from "./curriculum-schema.js";

export const GRADE_2_UNITS = buildGradeCards(
  [
    { id: "unit-1", title: "Unit 1", topic: "At my birthday party" },
    { id: "unit-2", title: "Unit 2", topic: "In the backyard" },
    { id: "unit-3", title: "Unit 3", topic: "At the seaside" },
    { id: "unit-4", title: "Unit 4", topic: "In the countryside" },
    { id: "unit-5", title: "Unit 5", topic: "In the classroom" },
    { id: "unit-6", title: "Unit 6", topic: "On the farm" },
    { id: "unit-7", title: "Unit 7", topic: "In the kitchen" },
    { id: "unit-8", title: "Unit 8", topic: "In the village" },
    { id: "unit-9", title: "Unit 9", topic: "In the grocery store" },
    { id: "unit-10", title: "Unit 10", topic: "At the zoo" },
    { id: "unit-11", title: "Unit 11", topic: "In the playground" },
    { id: "unit-12", title: "Unit 12", topic: "At the café" },
    { id: "unit-13", title: "Unit 13", topic: "In the maths class" },
    { id: "unit-14", title: "Unit 14", topic: "At home" },
    { id: "unit-15", title: "Unit 15", topic: "In the clothes shop" },
    { id: "unit-16", title: "Unit 16", topic: "At the campsite" }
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
