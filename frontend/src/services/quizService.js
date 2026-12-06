
import api from "./api";

// =====================================
// INSTRUCTOR QUIZ APIs
// =====================================

// Create New Quiz
export const createQuiz = async (quizData) => {
  const response = await api.post("/quizzes", quizData);
  return response.data;
};

// Get Instructor's Quizzes
export const getMyQuizzes = async () => {
  const response = await api.get("/quizzes/my-quizzes");
  return response.data;
};

// Get Single Quiz
export const getQuizById = async (quizId) => {
  const response = await api.get(`/quizzes/${quizId}`);
  return response.data;
};

// Update Quiz
export const updateQuiz = async (quizId, quizData) => {
  const response = await api.put(`/quizzes/${quizId}`, quizData);
  return response.data;
};

// Publish Quiz
export const publishQuiz = async (quizId) => {
  const response = await api.put(`/quizzes/${quizId}/publish`);
  return response.data;
};

// Delete Quiz
export const deleteQuiz = async (quizId) => {
  const response = await api.delete(`/quizzes/${quizId}`);
  return response.data;
};

// =====================================
// STUDENT QUIZ APIs
// =====================================

// Get Published Quizzes
export const getPublishedQuizzes = async () => {
  const response = await api.get("/quizzes/published");
  return response.data;
};

// Start Quiz Attempt
export const startQuiz = async (quizId) => {
  const response = await api.post(`/quizzes/${quizId}/start`);
  return response.data;
};

// Submit Quiz
// answers format:
// [
//   {
//     questionId: "question_id",
//     selectedAnswer: 0
//   }
// ]
export const submitQuiz = async (quizId, answers) => {
  const response = await api.post(
    `/quizzes/${quizId}/submit`,
    {
      answers,
    }
  );

  return response.data;
};

// Get Quiz Result
export const getQuizResult = async (attemptId) => {
  const response = await api.get(
    `/quizzes/attempts/${attemptId}/result`
  );

  return response.data;
};
