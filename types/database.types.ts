// Hand-written to match supabase/migrations/*.sql.
// Once the project is linked, prefer regenerating with:
//   npm run gen:types
// which overwrites this file from the live schema.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type WorkStatus = 'shipped' | 'in_progress' | 'archived'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          created_at: string
        }
        Insert: {
          id: string
          email: string
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          created_at?: string
        }
        Relationships: []
      }
      works: {
        Row: {
          id: string
          user_id: string
          title: string
          slug: string
          summary: string
          description: string
          tech_stack: string[]
          repo_url: string | null
          demo_url: string | null
          cover_image_url: string | null
          status: WorkStatus
          featured: boolean
          published: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          slug: string
          summary?: string
          description?: string
          tech_stack?: string[]
          repo_url?: string | null
          demo_url?: string | null
          cover_image_url?: string | null
          status?: WorkStatus
          featured?: boolean
          published?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          slug?: string
          summary?: string
          description?: string
          tech_stack?: string[]
          repo_url?: string | null
          demo_url?: string | null
          cover_image_url?: string | null
          status?: WorkStatus
          featured?: boolean
          published?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'works_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
    }
    Views: {}
    Functions: {}
    Enums: {
      work_status: WorkStatus
    }
  }
}
