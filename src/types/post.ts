export interface Post {
    id: string;
    title: string;
    slug: string;
    content_markdown: string;
    cover_image_url?: string;
    author_id: string;
    author_name: string;
    category_id: string;
    published: boolean;
    created_at: string;
    updated_at: string;
}