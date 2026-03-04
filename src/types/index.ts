// ─── Enums ────────────────────────────────────────────────────────────────────

export type UserRole = 'admin' | 'inspector' | 'tradie';

export type TradeType =
  | 'framing'
  | 'waterproofing'
  | 'electrical'
  | 'plumbing'
  | 'slab'
  | 'other';

export type BuildStage = 'pre-slab' | 'frame' | 'lockup' | 'fitout' | 'practical';

export type ProjectStatus = 'active' | 'pending' | 'completed';

export type InspectionStatus = 'draft' | 'in_progress' | 'completed';

export type DefectSeverity = 'critical' | 'medium' | 'low';

export type DefectStatus = 'open' | 'assigned' | 'resolved';

export type TaskStatus = 'pending' | 'in_progress' | 'completed';

// ─── Core Entities ────────────────────────────────────────────────────────────

export interface Org {
  id: string;
  name: string;
  created_at: string;
}

export interface User {
  id: string;
  org_id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  created_at: string;
}

export interface Project {
  id: string;
  org_id: string;
  name: string;
  address: string;
  trade: TradeType;
  build_stage: BuildStage;
  status: ProjectStatus;
  created_by: string;
  created_at: string;
}

export interface Inspection {
  id: string;
  project_id: string;
  org_id: string;
  inspector_id: string;
  status: InspectionStatus;
  trade: TradeType;
  build_stage: BuildStage;
  started_at?: string;
  completed_at?: string;
  created_at: string;
  // Offline-first fields
  is_synced: boolean;
  local_id?: string;
}

export interface Defect {
  id: string;
  inspection_id: string;
  title: string;
  description: string;
  location: string;
  severity: DefectSeverity;
  status: DefectStatus;
  assigned_to?: string;
  due_date?: string;
  created_at: string;
  // Offline-first fields
  is_synced: boolean;
  local_id?: string;
}

export interface DefectPhoto {
  id: string;
  defect_id: string;
  url: string;
  local_uri?: string; // local path before upload
  caption?: string;
  created_at: string;
}

export interface Clause {
  id: string;
  code: string;
  trade: TradeType;
  build_stage: BuildStage;
  title: string;
  description: string;
  requirement: string;
}

export interface DefectClauseRef {
  defect_id: string;
  clause_id: string;
  clause?: Clause;
  ai_confidence?: number;
  ai_explanation?: string;
}

export interface Task {
  id: string;
  defect_id: string;
  assigned_to: string;
  assignee?: User;
  due_date?: string;
  status: TaskStatus;
  created_at: string;
}

export interface Report {
  id: string;
  inspection_id: string;
  org_id: string;
  total_checks: number;
  passed_checks: number;
  failed_checks: number;
  compliance_score: number; // 0–100
  pdf_url?: string;
  generated_at: string;
}

// ─── UI / View Models ─────────────────────────────────────────────────────────

export interface ActivityItem {
  id: string;
  type:
    | 'inspection_started'
    | 'inspection_completed'
    | 'defect_added'
    | 'task_assigned'
    | 'report_generated';
  description: string;
  timestamp: string;
  color: 'green' | 'orange' | 'red';
}

export interface ProjectSummary extends Project {
  inspection_count: number;
  open_defect_count: number;
  latest_inspection?: Inspection;
}

export interface InspectionWithProject extends Inspection {
  project?: Project;
  defect_count?: number;
  report?: Report;
}

// ─── Offline Queue ────────────────────────────────────────────────────────────

export type OfflineOperationType =
  | 'create_inspection'
  | 'update_inspection'
  | 'create_defect'
  | 'update_defect'
  | 'upload_photo';

export interface OfflineOperation {
  id: string;
  type: OfflineOperationType;
  payload: Record<string, unknown>;
  created_at: string;
  retries: number;
}

// ─── API Responses ────────────────────────────────────────────────────────────

export interface ClauseMatchResponse {
  clauses: Array<{
    clause: Clause;
    confidence: number;
    explanation: string;
  }>;
}

export interface DefectAnalysisResponse {
  severity: DefectSeverity;
  summary: string;
  confidence: number;
}
