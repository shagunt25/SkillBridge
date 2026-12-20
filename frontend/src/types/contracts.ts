export type ProgressStatus = "Not Started" | "In Progress" | "Completed"

export interface MessageResponse {
  message: string
}

export interface SignupRequest {
  name: string
  email: string
  password: string
}

export interface SignupResponse {
  message: string
  email: string
}

export interface VerifyEmailRequest {
  email: string
  otp: string
}

export interface ResendOtpRequest {
  email: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface ForgotPasswordRequest {
  email: string
}

export interface VerifyResetOtpRequest {
  email: string
  otp: string
}

export interface ResetTokenResponse {
  reset_token: string
}

export interface ResetPasswordRequest {
  reset_token: string
  new_password: string
}

export interface ChangePasswordRequest {
  old_password: string
  new_password: string
}

export interface UserResponse {
  name: string
  email: string
  email_verified: boolean
}

export interface ResumeSkill {
  name: string
  level: string
}

export interface ResumeEducation {
  degree: string
  institution: string
  year: string
}

export interface ResumeExperience {
  role: string
  company: string
  duration: string
}

export interface ResumeProject {
  title: string
  description: string
}

export interface ResumeAnalysis {
  skills: ResumeSkill[]
  education: ResumeEducation[]
  experience: ResumeExperience[]
  projects: ResumeProject[]
}

export interface ResumeUploadResponse {
  message: string
  filename: string
  size_kb: number
  analysis: ResumeAnalysis
}

export interface CareerGoalRequest {
  target_role: string
}

export interface JobDescriptionRequest {
  job_description: string
}

export interface TargetSkillsResponse {
  target_role: string
  required_skills: string[]
}

export interface SkillGapResponse {
  target_role: string
  matched_skills: string[]
  missing_skills: string[]
  extra_skills: string[]
}

export interface PrioritizedSkill {
  skill: string
  priority: string
  priority_score: number
  priority_rank: number
}

export interface PrioritizedSkillsResponse {
  target_role: string
  prioritized_skills: PrioritizedSkill[]
}

export interface LearningResource {
  title: string
  url: string
  type: string
}

export interface RoadmapSubtopic {
  title: string
  description: string
  estimated_hours: number
  resources: LearningResource[]
  status: ProgressStatus
}

export interface RoadmapItem {
  skill: string
  priority: string
  priority_score: number
  priority_rank: number
  status: ProgressStatus
  estimated_hours: number
  subtopics: RoadmapSubtopic[]
}

export interface RoadmapResponse {
  target_role: string
  roadmap: RoadmapItem[]
}

export interface UpdateProgressRequest {
  skill: string
  status: ProgressStatus
}

export interface UpdateSubtopicProgressRequest {
  skill: string
  subtopic: string
  status: ProgressStatus
}

export interface ProgressResponse {
  target_role: string
  roadmap: RoadmapItem[]
  overall_progress: number
}

export interface DashboardResponse {
  name: string
  email: string
  current_skills: string[]
  target_role: string | null
  required_skills: string[]
  matched_skills: string[]
  missing_skills: string[]
  roadmap: RoadmapItem[]
  overall_progress: number
}
