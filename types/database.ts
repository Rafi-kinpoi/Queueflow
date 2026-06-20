export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          phone: string | null;
          role: Database["public"]["Enums"]["user_role"];
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          email: string;
          phone?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["users"]["Insert"]>;
      };
      restaurant_organizations: {
        Row: {
          id: string;
          name: string;
          owner_user_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          owner_user_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["restaurant_organizations"]["Insert"]>;
      };
      restaurant_branch: {
        Row: {
          id: string;
          organization_id: string | null;
          slug: string;
          name: string;
          description: string;
          cuisine: string;
          neighborhood: string;
          address: string;
          phone: string | null;
          halal_certified: boolean;
          rating: number;
          hero_image_url: string;
          integration_type: Database["public"]["Enums"]["restaurant_integration_type"];
          integration_provider: string | null;
          integration_notes: string | null;
          partner_category: Database["public"]["Enums"]["restaurant_partner_category"];
          customer_satisfaction_score: number;
          queue_reliability_score: number;
          queue_accuracy_score: number;
          queueflow_verified: boolean;
          featured_eligible: boolean;
          sponsored: boolean;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string | null;
          slug: string;
          name: string;
          description: string;
          cuisine: string;
          neighborhood: string;
          address: string;
          phone?: string | null;
          halal_certified?: boolean;
          rating: number;
          hero_image_url: string;
          integration_type?: Database["public"]["Enums"]["restaurant_integration_type"];
          integration_provider?: string | null;
          integration_notes?: string | null;
          partner_category?: Database["public"]["Enums"]["restaurant_partner_category"];
          customer_satisfaction_score?: number;
          queue_reliability_score?: number;
          queue_accuracy_score?: number;
          queueflow_verified?: boolean;
          featured_eligible?: boolean;
          sponsored?: boolean;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["restaurant_branch"]["Insert"]>;
      };
      branch_memberships: {
        Row: {
          id: string;
          branch_id: string;
          user_id: string;
          role: Database["public"]["Enums"]["branch_member_role"];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          branch_id: string;
          user_id: string;
          role?: Database["public"]["Enums"]["branch_member_role"];
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["branch_memberships"]["Insert"]>;
      };
      reservations: {
        Row: {
          id: string;
          branch_id: string;
          user_id: string | null;
          guest_name: string;
          guest_email: string | null;
          guest_phone: string | null;
          party_size: number;
          reservation_time: string;
          status: Database["public"]["Enums"]["reservation_status"];
          special_requests: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          branch_id: string;
          user_id?: string | null;
          guest_name: string;
          guest_email?: string | null;
          guest_phone?: string | null;
          party_size: number;
          reservation_time: string;
          status?: Database["public"]["Enums"]["reservation_status"];
          special_requests?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["reservations"]["Insert"]>;
      };
      menu: {
        Row: {
          id: string;
          branch_id: string;
          name: string;
          description: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          branch_id: string;
          name: string;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["menu"]["Insert"]>;
      };
      menu_items: {
        Row: {
          id: string;
          menu_id: string;
          name: string;
          description: string;
          price_cents: number;
          currency: string;
          item_category: string;
          image_url: string | null;
          is_popular: boolean;
          is_available: boolean;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          menu_id: string;
          name: string;
          description: string;
          price_cents: number;
          currency?: string;
          item_category?: string;
          image_url?: string | null;
          is_popular?: boolean;
          is_available?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["menu_items"]["Insert"]>;
      };
      floor_layout: {
        Row: {
          id: string;
          branch_id: string;
          name: string;
          version: number;
          is_active: boolean;
          width: number;
          height: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          branch_id: string;
          name: string;
          version?: number;
          is_active?: boolean;
          width?: number;
          height?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["floor_layout"]["Insert"]>;
      };
      tables: {
        Row: {
          id: string;
          branch_id: string;
          floor_layout_id: string;
          table_number: string;
          capacity: number;
          section: Database["public"]["Enums"]["table_section"];
          status: Database["public"]["Enums"]["table_status"];
          x_position: number;
          y_position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          branch_id: string;
          floor_layout_id: string;
          table_number: string;
          capacity: number;
          section: Database["public"]["Enums"]["table_section"];
          status?: Database["public"]["Enums"]["table_status"];
          x_position?: number;
          y_position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["tables"]["Insert"]>;
      };
      live_queue: {
        Row: {
          id: string;
          branch_id: string;
          status: string;
          current_queue_length: number;
          quoted_wait_minutes: number;
          seating_pace: string;
          average_party_size: number;
          last_updated_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          branch_id: string;
          status?: string;
          current_queue_length?: number;
          quoted_wait_minutes?: number;
          seating_pace: string;
          average_party_size?: number;
          last_updated_at?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["live_queue"]["Insert"]>;
      };
      queue_entries: {
        Row: {
          id: string;
          live_queue_id: string;
          branch_id: string;
          user_id: string | null;
          guest_name: string;
          guest_phone: string | null;
          notes: string | null;
          party_size: number;
          position: number;
          status: Database["public"]["Enums"]["queue_entry_status"];
          quoted_wait_minutes: number;
          estimated_call_time: string;
          joined_at: string;
          called_at: string | null;
          seated_at: string | null;
          cancelled_at: string | null;
          no_show_at: string | null;
        };
        Insert: {
          id?: string;
          live_queue_id: string;
          branch_id: string;
          user_id?: string | null;
          guest_name: string;
          guest_phone?: string | null;
          notes?: string | null;
          party_size: number;
          position: number;
          status?: Database["public"]["Enums"]["queue_entry_status"];
          quoted_wait_minutes?: number;
          estimated_call_time: string;
          joined_at?: string;
          called_at?: string | null;
          seated_at?: string | null;
          cancelled_at?: string | null;
          no_show_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["queue_entries"]["Insert"]>;
      };
      operating_hours: {
        Row: {
          id: string;
          branch_id: string;
          day_of_week: number;
          opens_at: string;
          closes_at: string;
          is_closed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          branch_id: string;
          day_of_week: number;
          opens_at: string;
          closes_at: string;
          is_closed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["operating_hours"]["Insert"]>;
      };
      staff_invitations: {
        Row: {
          id: string;
          branch_id: string;
          invited_email: string;
          token: string;
          role: Database["public"]["Enums"]["branch_member_role"];
          status: Database["public"]["Enums"]["staff_invitation_status"];
          invited_by: string | null;
          accepted_by: string | null;
          expires_at: string;
          token_hashed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          branch_id: string;
          invited_email: string;
          token?: string;
          role?: Database["public"]["Enums"]["branch_member_role"];
          status?: Database["public"]["Enums"]["staff_invitation_status"];
          invited_by?: string | null;
          accepted_by?: string | null;
          expires_at?: string;
          token_hashed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["staff_invitations"]["Insert"]>;
      };
      notifications: {
        Row: {
          id: string;
          user_id: string | null;
          branch_id: string | null;
          audience: Database["public"]["Enums"]["notification_audience"];
          type: Database["public"]["Enums"]["notification_type"];
          title: string;
          message: string;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          branch_id?: string | null;
          audience: Database["public"]["Enums"]["notification_audience"];
          type: Database["public"]["Enums"]["notification_type"];
          title: string;
          message: string;
          read_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
      };
      analytics_events: {
        Row: {
          id: string;
          branch_id: string;
          event_type: Database["public"]["Enums"]["analytics_event_type"];
          occurred_at: string;
          day_of_week: number;
          time_of_day: string;
          party_size: number | null;
          queue_length: number | null;
          wait_time_estimated: number | null;
          wait_time_actual: number | null;
          table_id: string | null;
          table_turnover_time: number | null;
          reservation_count: number | null;
          metadata: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          branch_id: string;
          event_type: Database["public"]["Enums"]["analytics_event_type"];
          occurred_at?: string;
          day_of_week?: number;
          time_of_day?: string;
          party_size?: number | null;
          queue_length?: number | null;
          wait_time_estimated?: number | null;
          wait_time_actual?: number | null;
          table_id?: string | null;
          table_turnover_time?: number | null;
          reservation_count?: number | null;
          metadata?: Json | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["analytics_events"]["Insert"]>;
      };
      activity_logs: {
        Row: {
          id: string;
          organization_id: string | null;
          branch_id: string | null;
          actor_user_id: string | null;
          event_type: Database["public"]["Enums"]["activity_event_type"];
          message: string;
          metadata: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string | null;
          branch_id?: string | null;
          actor_user_id?: string | null;
          event_type: Database["public"]["Enums"]["activity_event_type"];
          message: string;
          metadata?: Json | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["activity_logs"]["Insert"]>;
      };
      categories: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          description?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
      };
      branch_categories: {
        Row: {
          branch_id: string;
          category_id: string;
        };
        Insert: {
          branch_id: string;
          category_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["branch_categories"]["Insert"]>;
      };
      reservation_tables: {
        Row: {
          reservation_id: string;
          table_id: string;
        };
        Insert: {
          reservation_id: string;
          table_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["reservation_tables"]["Insert"]>;
      };
      tourism_partners: {
        Row: {
          id: string;
          name: string;
          partner_type: Database["public"]["Enums"]["tourism_partner_type"];
          referral_code: string;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          partner_type: Database["public"]["Enums"]["tourism_partner_type"];
          referral_code: string;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["tourism_partners"]["Insert"]>;
      };
      acquisition_referrals: {
        Row: {
          id: string;
          branch_id: string;
          user_id: string | null;
          tourism_partner_id: string | null;
          referral_source: Database["public"]["Enums"]["referral_source"];
          customer_source: string;
          source_reference: string | null;
          referral_code: string | null;
          attribution_status: Database["public"]["Enums"]["attribution_status"];
          queue_entry_id: string | null;
          reservation_id: string | null;
          created_at: string;
          converted_at: string | null;
        };
        Insert: {
          id?: string;
          branch_id: string;
          user_id?: string | null;
          tourism_partner_id?: string | null;
          referral_source?: Database["public"]["Enums"]["referral_source"];
          customer_source?: string;
          source_reference?: string | null;
          referral_code?: string | null;
          attribution_status?: Database["public"]["Enums"]["attribution_status"];
          queue_entry_id?: string | null;
          reservation_id?: string | null;
          created_at?: string;
          converted_at?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["acquisition_referrals"]["Insert"]>;
      };
      completed_visits: {
        Row: {
          id: string;
          branch_id: string;
          user_id: string | null;
          referral_id: string | null;
          queue_entry_id: string | null;
          reservation_id: string | null;
          party_size: number;
          completed_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          branch_id: string;
          user_id?: string | null;
          referral_id?: string | null;
          queue_entry_id?: string | null;
          reservation_id?: string | null;
          party_size?: number;
          completed_at?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["completed_visits"]["Insert"]>;
      };
      commission_rules: {
        Row: {
          id: string;
          branch_id: string;
          model: Database["public"]["Enums"]["commission_model"];
          rate_basis_points: number | null;
          fixed_fee_cents: number | null;
          currency: string;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          branch_id: string;
          model: Database["public"]["Enums"]["commission_model"];
          rate_basis_points?: number | null;
          fixed_fee_cents?: number | null;
          currency?: string;
          active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["commission_rules"]["Insert"]>;
      };
      commission_events: {
        Row: {
          id: string;
          commission_rule_id: string;
          completed_visit_id: string;
          amount_cents: number | null;
          currency: string;
          status: Database["public"]["Enums"]["commission_event_status"];
          created_at: string;
        };
        Insert: {
          id?: string;
          commission_rule_id: string;
          completed_visit_id: string;
          amount_cents?: number | null;
          currency?: string;
          status?: Database["public"]["Enums"]["commission_event_status"];
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["commission_events"]["Insert"]>;
      };
    };
    Enums: {
      reservation_status: "pending" | "confirmed" | "cancelled" | "completed";
      queue_entry_status: "waiting" | "called" | "seated" | "cancelled" | "no_show";
      table_status: "available" | "seating_now" | "occupied" | "finishing_soon" | "reserved" | "cleaning" | "offline";
      table_section: "indoor" | "patio" | "bar" | "private_room";
      user_role: "customer" | "restaurant_owner" | "restaurant_staff" | "admin";
      branch_member_role: "owner" | "manager" | "staff";
      staff_invitation_status: "pending" | "accepted" | "cancelled";
      activity_event_type: "restaurant_created" | "branch_created" | "owner_membership_created" | "staff_invited" | "queue_joined";
      notification_audience: "customer" | "staff";
      notification_type: "queue_joined" | "queue_called" | "reservation_created" | "reservation_confirmed" | "reservation_cancelled" | "staff_invited";
      analytics_event_type: "queue_joined" | "queue_called" | "customer_seated" | "queue_cancelled" | "reservation_created" | "reservation_confirmed" | "reservation_cancelled" | "table_occupied" | "table_freed" | "menu_item_unavailable";
      restaurant_integration_type: "digital_queue" | "pos_turnover" | "manual_dashboard";
      restaurant_partner_category: "fully_integrated" | "partially_digital" | "traditional";
      referral_source: "queueflow_listing" | "featured_listing" | "hotel" | "travel_agency" | "tourism_organization" | "mosque_community" | "direct" | "other";
      attribution_status: "viewed" | "queue_joined" | "reservation_created" | "completed_visit";
      tourism_partner_type: "hotel" | "travel_agency" | "tourism_organization" | "mosque_community";
      commission_model: "percentage" | "fixed_completed_visit";
      commission_event_status: "pending" | "eligible" | "calculated" | "void";
    };
  };
};
