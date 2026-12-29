import { buildGradeCards } from "./curriculum-schema.js";

export const GRADE_4_UNITS = buildGradeCards(
  [
    { id: "unit-1", title: "Unit 1", topic: "My friends" },
    { id: "unit-2", title: "Unit 2", topic: "Time and daily routines" },
    { id: "unit-3", title: "Unit 3", topic: "My week" },
    { id: "unit-4", title: "Unit 4", topic: "My birthday party" },
    { id: "unit-5", title: "Unit 5", topic: "Things we can do" },
    { id: "unit-6", title: "Unit 6", topic: "Our school facilities" },
    { id: "unit-7", title: "Unit 7", topic: "Our timetables" },
    { id: "unit-8", title: "Unit 8", topic: "My favourite subjects" },
    { id: "unit-9", title: "Unit 9", topic: "Our sports day" },
    { id: "unit-10", title: "Unit 10", topic: "Our summer holidays" },
    { id: "unit-11", title: "Unit 11", topic: "My home" },
    { id: "unit-12", title: "Unit 12", topic: "Jobs" },
    { id: "unit-13", title: "Unit 13", topic: "Appearance" },
    { id: "unit-14", title: "Unit 14", topic: "Daily activities" },
    { id: "unit-15", title: "Unit 15", topic: "My family's weekends" },
    { id: "unit-16", title: "Unit 16", topic: "Weather" },
    { id: "unit-17", title: "Unit 17", topic: "In the city" },
    { id: "unit-18", title: "Unit 18", topic: "At the shopping centre" },
    { id: "unit-19", title: "Unit 19", topic: "The animal world" },
    { id: "unit-20", title: "Unit 20", topic: "At summer camp" }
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
