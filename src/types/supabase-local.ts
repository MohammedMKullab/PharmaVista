// Backup Manager Service Types
export type BackupLog = {
  id?: string
  pharmacy_id: string
  user_id: string
  operation_type: 'upload' | 'scheduled_upload' | 'download' | 'delete'
  filename?: string
  file_size?: number
  status: 'success' | 'failed' | 'duplicate'
  error_message?: string | null
  metadata?: Record<string, any> | null
  created_at?: string
}

export type BackupMetadata = {
  id?: string
  filename: string
  file_path: string
  pharmacy_id: string
  uploaded_by: string
  file_size: number
  checksum: string
  created_at?: string
}

export type BackupSchedule = {
  pharmacy_id: string
  user_id: string
  is_enabled: boolean
  interval_type: 'daily' | 'weekly' | 'monthly'
  interval_days: number
  last_backup_at?: string | null
  created_at?: string
  updated_at?: string
}

// BackupManagerService function signatures
export type UploadBackupParams = {
  pharmacyId: string
  userId: string
  backupData: any
  filename: string
}

export type UploadBackupResult = {
  message: string
  filename: string
  filePath?: string
  isDuplicate?: boolean
}

export type GenerateBackupData = (pharmacyId: string, exportedBy: string) => Promise<any>

// You can add more types for list, logs, schedule, download, delete, etc. as needed
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      device_sessions: {
        Row: {
          created_at: string | null
          device_mac_address: string
          expires_at: string | null
          id: string
          is_active: boolean | null
          pharmacy_id: string | null
          session_token: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          device_mac_address: string
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          pharmacy_id?: string | null
          session_token: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          device_mac_address?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          pharmacy_id?: string | null
          session_token?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "device_sessions_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "device_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      },
      pharmacies: {
        Row: {
          address: string | null
          created_at: string | null
          email: string | null
          id: string
          license_number: string | null
          max_cashiers: number
          max_managers: number
          name: string
          phone: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          license_number?: string | null
          max_cashiers?: number
          max_managers?: number
          name: string
          phone?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          license_number?: string | null
          max_cashiers?: number
          max_managers?: number
          name?: string
          phone?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      },
      profiles: {
        Row: {
          avatar: string | null
          created_at: string | null
          email: string
          id: string
          name: string
          pharmacy_id: string | null
          role: Database["public"]["Enums"]["app_role"]
          status: string
          updated_at: string | null
        }
        Insert: {
          avatar?: string | null
          created_at?: string | null
          email: string
          id: string
          name: string
          pharmacy_id?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          status?: string
          updated_at?: string | null
        }
        Update: {
          avatar?: string | null
          created_at?: string | null
          email?: string
          id?: string
          name?: string
          pharmacy_id?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
        ]
      },
      backup_metadata: {
        Row: {
          id?: string
          filename: string
          file_path: string
          pharmacy_id: string
          uploaded_by: string
          file_size: number
          checksum: string
          created_at?: string
        }
        Insert: {
          id?: string
          filename: string
          file_path: string
          pharmacy_id: string
          uploaded_by: string
          file_size: number
          checksum: string
          created_at?: string
        }
        Update: {
          id?: string
          filename?: string
          file_path?: string
          pharmacy_id?: string
          uploaded_by?: string
          file_size?: number
          checksum?: string
          created_at?: string
        }
        Relationships: []
      },
      backup_logs: {
        Row: {
          id?: string
          pharmacy_id: string
          user_id: string
          operation_type: 'upload' | 'scheduled_upload' | 'download' | 'delete'
          filename?: string
          file_size?: number
          status: 'success' | 'failed' | 'duplicate'
          error_message?: string | null
          metadata?: Record<string, any> | null
          created_at?: string
        }
        Insert: {
          id?: string
          pharmacy_id: string
          user_id: string
          operation_type: 'upload' | 'scheduled_upload' | 'download' | 'delete'
          filename?: string
          file_size?: number
          status: 'success' | 'failed' | 'duplicate'
          error_message?: string | null
          metadata?: Record<string, any> | null
          created_at?: string
        }
        Update: {
          id?: string
          pharmacy_id?: string
          user_id?: string
          operation_type?: 'upload' | 'scheduled_upload' | 'download' | 'delete'
          filename?: string
          file_size?: number
          status?: 'success' | 'failed' | 'duplicate'
          error_message?: string | null
          metadata?: Record<string, any> | null
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_employee_limits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_sessions: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_current_user_pharmacy_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_pharmacy_stats: {
        Args: {
          pharmacy_uuid: string
        }
        Returns: Json
      }
      handle_new_user: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      has_super_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      update_updated_at: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
    }
    Enums: {
      app_role: "SUPER_ADMIN" | "PHARMACY_MANAGER" | "CASHIER" | "INVENTORY"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (Database["public"]["Tables"] & Database["public"]["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (Database["public"]["Tables"] &
        Database["public"]["Views"])
    ? (Database["public"]["Tables"] &
        Database["public"]["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof Database["public"]["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof Database["public"]["Tables"]
    ? Database["public"]["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof Database["public"]["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof Database["public"]["Tables"]
    ? Database["public"]["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof Database["public"]["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof Database["public"]["Enums"]
    ? Database["public"]["Enums"][PublicEnumNameOrOptions]
    : never

// أنواع مساعدة إضافية للاستخدام السهل
export type Profile = Tables<'profiles'>
export type Pharmacy = Tables<'pharmacies'>
export type DeviceSession = Tables<'device_sessions'>
export type AppRole = Enums<'app_role'>

// أنواع للإدراج والتحديث
export type ProfileInsert = TablesInsert<'profiles'>
export type ProfileUpdate = TablesUpdate<'profiles'>
export type PharmacyInsert = TablesInsert<'pharmacies'>
export type PharmacyUpdate = TablesUpdate<'pharmacies'>
export type DeviceSessionInsert = TablesInsert<'device_sessions'>
export type DeviceSessionUpdate = TablesUpdate<'device_sessions'>

// أنواع مركبة مفيدة
export type ProfileWithPharmacy = Profile & {
  pharmacies?: Pharmacy | null
}

export type PharmacyWithProfiles = Pharmacy & {
  profiles?: Profile[]
}

export type PharmacyStats = {
  total_employees: number
  active_employees: number
  managers: number
  cashiers: number
  inventory_staff: number
}

// أنواع للحالات (Status)
export type ProfileStatus = 'active' | 'inactive' | 'suspended'
export type PharmacyStatus = 'active' | 'inactive' | 'suspended'

// أنواع للاستجابات
export type ApiResponse<T> = {
  data?: T
  error?: string
  message?: string
}

// أنواع للمرشحات (Filters)
export type ProfileFilter = {
  pharmacy_id?: string
  role?: AppRole
  status?: ProfileStatus
  search?: string
}

export type PharmacyFilter = {
  status?: PharmacyStatus
  search?: string
}