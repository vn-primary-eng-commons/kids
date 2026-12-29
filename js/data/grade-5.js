import { buildGradeCards } from "./curriculum-schema.js";

export const GRADE_5_UNITS = buildGradeCards(
  [
    { id: "unit-1", title: "Unit 1", topic: "All about me!" },
    { id: "unit-2", title: "Unit 2", topic: "Our homes" },
    { id: "unit-3", title: "Unit 3", topic: "My foreign friends" },
    { id: "unit-4", title: "Unit 4", topic: "Our free-time activities" },
    { id: "unit-5", title: "Unit 5", topic: "My future job" },
    { id: "unit-6", title: "Unit 6", topic: "Our school rooms" },
    { id: "unit-7", title: "Unit 7", topic: "Our favourite school activities" },
    { id: "unit-8", title: "Unit 8", topic: "In our classroom" },
    { id: "unit-9", title: "Unit 9", topic: "Our outdoor activities" },
    { id: "unit-10", title: "Unit 10", topic: "Our school trip" },
    { id: "unit-11", title: "Unit 11", topic: "Family time" },
    { id: "unit-12", title: "Unit 12", topic: "Our Tet holiday" },
    { id: "unit-13", title: "Unit 13", topic: "Our special days" },
    { id: "unit-14", title: "Unit 14", topic: "Staying healthy" },
    { id: "unit-15", title: "Unit 15", topic: "Our health" },
    { id: "unit-16", title: "Unit 16", topic: "Seasons and the weather" },
    { id: "unit-17", title: "Unit 17", topic: "Stories for children" },
    { id: "unit-18", title: "Unit 18", topic: "Means of transport" },
    { id: "unit-19", title: "Unit 19", topic: "Places of interest" },
    { id: "unit-20", title: "Unit 20", topic: "Our summer holidays" }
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
