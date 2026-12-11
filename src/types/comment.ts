export interface CommentItem {
  id: string;
  post_id: string | null;
  author_id: string | null;
  parent_id: string | null;
  root_id: string | null;
  depth: number;
  reply_count: number;
  is_deleted: boolean;
  content: string;
  image_url: string | null;
  author_name: string;
  author_username?: string;
  author_avatar_url?: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface CreateCommentPayload {
  content?: string;
  parent_id?: string | null;
  image_url?: string | null;
}

export interface UpdateCommentPayload {
  content: string;
}
