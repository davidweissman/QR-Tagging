export interface Wall {
  id: string;
  slug: string;
  location_desc: string | null;
  is_active: boolean;
  created_at: string;
}

export type ModerationStatus = "pending" | "approved" | "flagged" | "rejected";

export interface Tag {
  id: string;
  wall_id: string;
  image_url: string;
  moderation_status: ModerationStatus;
  created_at: string;
}
