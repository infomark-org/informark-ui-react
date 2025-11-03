// User & Authentication Types
export interface User {
  id: number;
  first_name: string;
  last_name: string;
  avatar_url?: string;
  email: string;
  student_number?: string;
  semester?: number;
  subject?: string;
  language?: string;
  root?: boolean;
}

export type Role = 'student' | 'tutor' | 'admin' | 'root';

export interface AuthResponse {
  access_token: string;
}

export interface LoginRequest {
  email: string;
  plain_password: string;
}

export interface RegisterRequest {
  first_name: string;
  last_name: string;
  email: string;
  student_number: string;
  semester: number;
  subject: string;
  language: string;
  plain_password: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetComplete {
  reset_password_token: string;
  plain_password: string;
}

export interface EmailConfirmation {
  confirmation_token: string;
}

// Course Types
export interface Course {
  id: number;
  name: string;
  description: string;
  begins_at: string;
  ends_at: string;
  required_percentage: number;
}

export interface CourseRole {
  role: number; // 0=student, 1=tutor, 2=admin
}

// Sheet Types
export interface Sheet {
  id: number;
  name: string;
  publish_at: string;
  due_at: string;
}

// Task Types
export interface Task {
  id: number;
  name: string;
  max_points: number;
  public_tests_url?: string;
  public_docker_image?: string;
  private_tests_url?: string;
  private_docker_image?: string;
}

// Material Types
export interface Material {
  id: number;
  name: string;
  kind: number;
  publish_at: string;
  lecture_at: string;
  required_role: number;
}

// Group Types
export interface Group {
  id: number;
  tutor: User;
  description: string;
}

export interface GroupBid {
  group_id: number;
  bid: number;
}

export interface GroupEnrollmentChange {
  user_id: number;
  group_id: number;
}

// Grade Types
export interface Grade {
  id: number;
  public_execution_state: number;
  private_execution_state: number;
  public_test_log: string;
  private_test_log: string;
  public_test_status: number;
  private_test_status: number;
  acquired_points: number;
  feedback: string;
  tutor_id: number;
  submission_id: number;
  file_url: string;
  updated_at: string;
}

export interface MissingGrade {
  user_id: number;
  task_id: number;
  user: User;
  task: Task;
}

// Submission Types
export interface Submission {
  id: number;
  user_id: number;
  task_id: number;
  file_url: string;
  created_at: string;
}

export interface TaskRatingResponse {
  rating: number;
}

// Enrollment Types
export interface Enrollment {
  id: number;
  user: User;
  role: number;
}

export interface UserEnrollment {
  user_id: number;
  role: number;
}

export interface AccountEnrollment {
  course: Course;
  role: number;
}

// Exam Types
export interface Exam {
  id: number;
  name: string;
  description: string;
  exam_time: string;
  course_id: number;
}

export interface ExamEnrollment {
  exam_id: number;
  status: number;
}

// Mail Types
export interface Mail {
  subject: string;
  body: string;
}

// Point Overview Types
export interface PointOverview {
  user: User;
  points: number[];
  total_points: number;
}

export interface SheetPoints {
  sheet: Sheet;
  points: PointOverview[];
}

// Account Types
export interface Account {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  student_number: string;
  semester: number;
  subject: string;
  language: string;
}

export interface AccountUpdate {
  first_name?: string;
  last_name?: string;
  email?: string;
  student_number?: string;
  semester?: number;
  subject?: string;
  language?: string;
  old_plain_password?: string;
  new_plain_password?: string;
}

// Error Types
export interface ApiError {
  message: string;
  status?: number;
}

// Utility Types
export type AsyncState<T> = {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
};

export type PaginationParams = {
  limit?: number;
  offset?: number;
};

export type FilterParams = {
  search?: string;
  role?: number;
};
