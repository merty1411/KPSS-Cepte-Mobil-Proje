/**
 * Rota adları tek yerde tutulur; ekranlarda string yerine bu sabitler kullanılır.
 */
export const ROUTES = {
  // Auth akışı
  LOGIN: 'Login',
  REGISTER: 'Register',
  FORGOT_PASSWORD: 'ForgotPassword',

  // Uygulama (stack)
  MAIN_TABS: 'MainTabs',
  TOPIC_LIST: 'TopicList',
  QUIZ: 'Quiz',
  QUIZ_RESULT: 'QuizResult',
  MISTAKES: 'Mistakes',
  STATISTICS: 'Statistics',
  QUESTION_DETAIL: 'QuestionDetail',
  EDIT_PROFILE: 'EditProfile',
  CHANGE_PASSWORD: 'ChangePassword',

  // Alt sekmeler (onaylanan 5 sekme)
  HOME: 'Home',
  LESSONS: 'Lessons',
  MY_TESTS: 'MyTests',
  FAVORITES: 'Favorites',
  PROFILE: 'Profile',
};
