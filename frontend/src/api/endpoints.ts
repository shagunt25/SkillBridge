import { api } from "@/api/client"
import type {
  CareerGoalRequest,
  ChangePasswordRequest,
  DashboardResponse,
  ForgotPasswordRequest,
  JobDescriptionRequest,
  LoginRequest,
  MessageResponse,
  PrioritizedSkillsResponse,
  ProgressResponse,
  ResendOtpRequest,
  ResetPasswordRequest,
  ResetTokenResponse,
  ResumeUploadResponse,
  RoadmapResponse,
  SignupRequest,
  SignupResponse,
  SkillGapResponse,
  TargetSkillsResponse,
  UpdateProgressRequest,
  UpdateSubtopicProgressRequest,
  UserResponse,
  VerifyEmailRequest,
  VerifyResetOtpRequest,
} from "@/types/contracts"

export const authApi = {
  signup: (payload: SignupRequest) =>
    api.post<SignupResponse>("/api/auth/signup", payload),
  verifyEmail: (payload: VerifyEmailRequest) =>
    api.post<MessageResponse>("/api/auth/verify-email", payload),
  resendVerificationOtp: (payload: ResendOtpRequest) =>
    api.post<MessageResponse>("/api/auth/resend-verification-otp", payload),
  login: (payload: LoginRequest) =>
    api.post<MessageResponse>("/api/auth/login", payload),
  logout: () => api.post<MessageResponse>("/api/auth/logout"),
  forgotPassword: (payload: ForgotPasswordRequest) =>
    api.post<MessageResponse>("/api/auth/forgot-password", payload),
  verifyResetOtp: (payload: VerifyResetOtpRequest) =>
    api.post<ResetTokenResponse>("/api/auth/verify-reset-otp", payload),
  resetPassword: (payload: ResetPasswordRequest) =>
    api.post<MessageResponse>("/api/auth/reset-password", payload),
}

export const usersApi = {
  me: () => api.get<UserResponse>("/api/users/me"),
  changePassword: (payload: ChangePasswordRequest) =>
    api.post<MessageResponse>("/api/users/me/change-password", payload),
  deleteAccount: () => api.delete<MessageResponse>("/api/users/me"),
}

export const resumeApi = {
  upload: (file: File) => {
    const formData = new FormData()
    formData.append("file", file)
    return api.post<ResumeUploadResponse>("/api/resume/upload", formData)
  },
}

export const targetApi = {
  career: (payload: CareerGoalRequest) =>
    api.post<TargetSkillsResponse>("/api/target/career", payload),
  jobDescription: (payload: JobDescriptionRequest) =>
    api.post<TargetSkillsResponse>("/api/target/job", payload),
}

export const analysisApi = {
  skillGap: () => api.get<SkillGapResponse>("/api/analysis/skill-gap"),
  prioritizedSkills: () =>
    api.get<PrioritizedSkillsResponse>("/api/analysis/prioritized-skills"),
}

export const roadmapApi = {
  generate: () => api.post<RoadmapResponse>("/api/roadmap/generate"),
}

export const progressApi = {
  get: () => api.get<ProgressResponse>("/api/progress"),
  updateSkill: (payload: UpdateProgressRequest) =>
    api.patch<ProgressResponse>("/api/progress/update", payload),
  updateSubtopic: (payload: UpdateSubtopicProgressRequest) =>
    api.patch<ProgressResponse>("/api/progress/subtopic/update", payload),
}

export const dashboardApi = {
  get: () => api.get<DashboardResponse>("/api/dashboard"),
}
