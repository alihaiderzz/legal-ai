export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          full_name: string | null
          avatar_url: string | null
          jurisdiction: string | null
          student_mode: boolean | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          jurisdiction?: string | null
          student_mode?: boolean | null
        }
        Update: {
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          jurisdiction?: string | null
          student_mode?: boolean | null
          updated_at?: string
        }
      }
      conversations: {
        Row: {
          id: string
          user_id: string
          title: string
          jurisdiction: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          title?: string
          jurisdiction?: string | null
        }
        Update: {
          title?: string
          jurisdiction?: string | null
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          user_id: string
          role: 'user' | 'assistant'
          content: string
          confidence_score: number | null
          citations: Json
          created_at: string
        }
        Insert: {
          conversation_id: string
          user_id: string
          role: 'user' | 'assistant'
          content: string
          confidence_score?: number | null
          citations?: Json
        }
        Update: never
      }
      saved_documents: {
        Row: {
          id: string
          user_id: string
          type: 'chat' | 'contract' | 'citation'
          title: string
          content: string
          metadata: Json
          jurisdiction: string | null
          tags: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          type: 'chat' | 'contract' | 'citation'
          title: string
          content: string
          metadata?: Json
          jurisdiction?: string | null
          tags?: string[]
        }
        Update: {
          title?: string
          content?: string
          metadata?: Json
          jurisdiction?: string | null
          tags?: string[]
          updated_at?: string
        }
      }
      contract_analyses: {
        Row: {
          id: string
          user_id: string
          document_name: string
          content: string
          risk_score: number | null
          findings: Json
          jurisdiction: string | null
          created_at: string
        }
        Insert: {
          user_id: string
          document_name: string
          content: string
          risk_score?: number | null
          findings?: Json
          jurisdiction?: string | null
        }
        Update: never
      }
      citations: {
        Row: {
          id: string
          user_id: string
          type: string
          formatted: string
          raw_data: Json
          created_at: string
        }
        Insert: {
          user_id: string
          type: string
          formatted: string
          raw_data?: Json
        }
        Update: never
      }
    }
  }
}
