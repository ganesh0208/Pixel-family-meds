// ── Database row types ──

export interface Profile {
  id: string;
  display_name: string;
  avatar: string;
  xp: number;
  streak_current: number;
  streak_best: number;
  streak_last_date: string | null;
  notifications_enabled: boolean;
  share_medicine_names: boolean;
  created_at: string;
  updated_at: string;
}

export interface Family {
  id: string;
  name: string;
  invite_code: string;
  created_by: string;
  created_at: string;
}

export interface FamilyMember {
  family_id: string;
  user_id: string;
  role: 'admin' | 'member';
  joined_at: string;
  display_name?: string;
  avatar?: string;
}

export interface MemberWithProfile extends FamilyMember {
  profile: Profile;
}

export interface Medicine {
  id: string;
  family_id: string;
  owner_user_id: string;
  name: string;
  scheduled_time: string; // HH:MM or HH:MM:SS
  is_active: boolean;
  dosage_text?: string | null;
  instructions?: string | null;
  start_date?: string;
  end_date?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface MedicineSchedule {
  id: string;
  medicine_id: string;
  scheduled_time: string; // HH:MM:SS
  created_at: string;
}

export interface DoseLog {
  id: string;
  medicine_id: string;
  scheduled_date: string; // YYYY-MM-DD
  completed_at: string | null;
  completed_by?: string | null;
  schedule_id?: string;
  owner_user_id?: string;
  status?: 'pending' | 'taken' | 'skipped';
  created_at?: string;
  updated_at?: string;
}

export interface XpLedgerEntry {
  id: string;
  user_id: string;
  dose_log_id: string | null;
  amount: number;
  reason: string;
  created_at: string;
}

// ── Composite / view types ──

export type DoseStatus = 'taken' | 'pending' | 'overdue' | 'upcoming';

export interface DailyDose {
  schedule?: MedicineSchedule;
  medicine: Medicine;
  log: DoseLog | null;
  status: DoseStatus;
}

// ── Input types ──

export interface AddMedicineInput {
  name: string;
  dosageText?: string;
  instructions?: string;
  times: string[];      // e.g. ["08:00", "20:00"]
  startDate?: string;   // YYYY-MM-DD
  endDate?: string;
}

// ── Result helper ──

export type Result<T = void> =
  | { success: true; data?: T }
  | { success: false; error: string };

// ── Navigation param lists ──

export type AuthStackParams = {
  Welcome: undefined;
  Login: undefined;
  SignUp: undefined;
};

export type OnboardingStackParams = {
  ProfileSetup: undefined;
  FamilyChoice: undefined;
  CreateFamily: undefined;
  JoinFamily: undefined;
};

export type MainTabParams = {
  DashboardTab: undefined;
  QuestsTab: undefined;
  RewardsTab: undefined;
  SettingsTab: undefined;
};

export type DashboardStackParams = {
  Dashboard: undefined;
};

export type ChecklistStackParams = {
  Checklist: undefined;
  AddMedicine: undefined;
  EditMedicine: { medicineId: string };
};

export type SettingsStackParams = {
  Settings: undefined;
};
