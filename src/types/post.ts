export interface PostSummary {
  id: string;
  author_id: string;
  category_id: string | null;
  title: string;
  slug: string;
  cover_image_url: string | null;
  published: boolean | null;
  created_at: string | null;
  updated_at: string | null;
  like_count: number | null;
  comment_count: number | null;
  save_count: number | null;
  author_name: string;
}

export interface Post extends PostSummary {
  content_markdown: string;
}

export interface CreatePostPayload {
  title: string;
  content_markdown: string;
  cover_image_url?: string | null;
  category_id?: string | null;
}

export interface UpdatePostPayload {
  title?: string;
  content_markdown?: string;
  category_id?: string | null;
  cover_image_url?: string | null;
  published?: boolean;
}
