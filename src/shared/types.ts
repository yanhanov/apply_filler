export type CoverLetterTone = 'short' | 'professional' | 'enthusiastic'

export type AiProvider =
  | 'gemini'
  | 'deepseek'
  | 'openai'
  | 'claude'
  | 'grok'
  | 'openrouter'

export type FieldIntent =
  | 'full_name'
  | 'first_name'
  | 'last_name'
  | 'email'
  | 'phone'
  | 'country'
  | 'city'
  | 'location'
  | 'linkedin'
  | 'github'
  | 'portfolio'
  | 'twitter'
  | 'telegram'
  | 'current_title'
  | 'current_company'
  | 'years_experience'
  | 'skills'
  | 'work_experience'
  | 'education'
  | 'languages'
  | 'salary'
  | 'notice_period'
  | 'work_arrangement'
  | 'employment_type'
  | 'availability'
  | 'timezone'
  | 'remote_experience'
  | 'work_authorization'
  | 'tax_residency_match'
  | 'willing_to_relocate'
  | 'self_employed'
  | 'home_office'
  | 'async_experience'
  | 'referral_source'
  | 'cover_letter'
  | 'custom_question'
  | 'unknown'

export type FieldControl = 'native' | 'custom_button'

export interface LanguageEntry {
  name: string
  level: string
}

export interface EducationEntry {
  school: string
  degree: string
  years: string
}

export interface ExperienceEntry {
  title: string
  company: string
  start: string
  end: string
  description: string
}

export interface CandidateProfile {
  fullName: string
  email: string
  phone: string
  country: string
  city: string
  location: string
  linkedin: string
  github: string
  portfolio: string
  twitter: string
  telegram: string
  currentTitle: string
  currentCompany: string
  yearsExperience: string
  /** Comma-joined for form fill; prefer skillsList in the editor. */
  skills: string
  workExperience: string
  education: string
  languages: string
  skillsList: string[]
  languagesList: LanguageEntry[]
  educationList: EducationEntry[]
  experienceList: ExperienceEntry[]
  bio: string
  preferredSalary: string
  salaryAmount: string
  salaryCurrency: string
  salaryPeriod: string
  noticePeriod: string
  workArrangement: string
  employmentType: string
  availability: string
  timezone: string
  remoteExperience: string
  workAuthorization: string
  taxResidencyMatches: string
  willingToRelocate: string
  selfEmployed: string
  homeOffice: string
  asyncExperience: string
  referralSource: string
  coverLetterTone: CoverLetterTone
  /** Extra instructions for Gemini when drafting the cover letter. */
  coverLetterPrompt: string
  /** Active AI provider for Fill and selection answers. */
  aiProvider: AiProvider
  geminiApiKey: string
  deepseekApiKey: string
  /** Optional OpenAI-compatible base URL (Belarus gateways, proxies). Empty = official DeepSeek. */
  deepseekBaseUrl: string
  /** Optional model slug. Empty = deepseek-flash. */
  deepseekModel: string
  openaiApiKey: string
  claudeApiKey: string
  grokApiKey: string
  openrouterApiKey: string
  /** Optional OpenRouter model slug, e.g. google/gemini-2.0-flash-001 */
  openrouterModel: string
}

export const DEFAULT_PROFILE: CandidateProfile = {
  fullName: '',
  email: '',
  phone: '',
  country: '',
  city: '',
  location: '',
  linkedin: '',
  github: '',
  portfolio: '',
  twitter: '',
  telegram: '',
  currentTitle: '',
  currentCompany: '',
  yearsExperience: '',
  skills: '',
  workExperience: '',
  education: '',
  languages: '',
  skillsList: [],
  languagesList: [],
  educationList: [],
  experienceList: [],
  bio: '',
  preferredSalary: '',
  salaryAmount: '',
  salaryCurrency: 'USD',
  salaryPeriod: 'month',
  noticePeriod: '',
  workArrangement: '',
  employmentType: '',
  availability: '',
  timezone: '',
  remoteExperience: '',
  workAuthorization: '',
  taxResidencyMatches: 'Yes',
  willingToRelocate: '',
  selfEmployed: '',
  homeOffice: '',
  asyncExperience: '',
  referralSource: '',
  coverLetterTone: 'professional',
  coverLetterPrompt: '',
  aiProvider: 'gemini',
  geminiApiKey: '',
  deepseekApiKey: '',
  deepseekBaseUrl: '',
  deepseekModel: '',
  openaiApiKey: '',
  claudeApiKey: '',
  grokApiKey: '',
  openrouterApiKey: '',
  openrouterModel: '',
}

export interface VacancyInfo {
  title: string
  company: string
  description: string
  pageUrl: string
}

export interface ScannedField {
  id: string
  tagName: string
  type: string
  name: string
  placeholder: string
  label: string
  ariaLabel: string
  autocomplete: string
  options: string[]
  intent: FieldIntent
  needsLlm: boolean
  currentValue: string
  control: FieldControl
}

export interface FieldAnswer {
  id: string
  value: string
}

export interface FillRequest {
  vacancy: VacancyInfo
  fields: ScannedField[]
}

export interface FillResponse {
  ok: boolean
  answers: FieldAnswer[]
  coverLetter: string
  fileUploadHint: boolean
  cvAttached?: boolean
  /** Soft notice (e.g. LLM skipped / degraded) — fill may still succeed. */
  warning?: string
  error?: string
  debug?: {
    scanned: number
    matched: number
    filled: number
    skipped: number
    filesFilled?: number
    usedLlm?: boolean
    unmatched: Array<{ id: string; intent: string; label: string }>
    /** Per-field decision: intent, value source, label, written text. */
    trace?: string[]
  }
}

export type MessageType =
  | { type: 'PING' }
  | { type: 'SCAN_PAGE' }
  | {
      type: 'FILL_PAGE'
      answers: FieldAnswer[]
      coverLetter: string
      attachCv?: boolean
      fileFields?: import('./cvTypes').ScannedFileField[]
    }
  | { type: 'GET_PROFILE' }
  | { type: 'SAVE_PROFILE'; profile: CandidateProfile }
  | { type: 'GET_CV_META' }
  | { type: 'SAVE_CV'; cv: import('./cvTypes').StoredCvFile }
  | { type: 'CLEAR_CV' }
  | { type: 'RUN_FILL' }
  | { type: 'GET_FILL_STATUS' }
  | { type: 'RUN_AI_ANSWER'; question: string; vacancy: VacancyInfo }

export type FillStatusResponse = {
  status: 'idle' | 'running' | 'done'
  startedAt: number
  result?: FillResponse
}

export type AiAnswerResponse = {
  ok: boolean
  answer?: string
  error?: string
}

export type ScanPageResult = {
  vacancy: VacancyInfo
  fields: ScannedField[]
  fileUploadCount: number
  fileFields: import('./cvTypes').ScannedFileField[]
}

export type FillPageResult = {
  filled: number
  skipped: number
  filesFilled: number
}
