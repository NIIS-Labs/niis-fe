"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  CornerDownRight,
  ImagePlus,
  Loader2,
  MessageCircle,
  Pencil,
  Send,
  Trash2,
  X,
} from "lucide-react";

import { useAuth } from "@/components/providers/AuthProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import clientApi from "@/lib/clientApi";
import { compressImageToBlob } from "@/lib/image-utils";
import { cn } from "@/lib/utils";
import type { ApiResponse, CommentItem, PaginatedResponse } from "@/types";

const PAGE_LIMIT = 10;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "U";
}

function formatRelativeTime(iso: string | null, isEn: boolean): string {
  if (!iso) return "";
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - time) / 1000));
  if (diffSec < 60) return isEn ? "Just now" : "Vừa xong";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return isEn ? `${diffMin}m ago` : `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return isEn ? `${diffHour}h ago` : `${diffHour} giờ trước`;
  return new Date(iso).toLocaleDateString(isEn ? "en-US" : "vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function useMaxVisualDepth(): number {
  const [maxDepth, setMaxDepth] = useState(2);

  useEffect(() => {
    const update = () => {
      setMaxDepth(window.innerWidth >= 1024 ? 3 : 2);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return maxDepth;
}

async function uploadCommentImage(file: File, isEn: boolean): Promise<string> {
  const { blob, contentType, extension } = await compressImageToBlob(file, 1200, 0.78);
  const formData = new FormData();
  formData.append(
    "file",
    new File([blob], `comment.${extension}`, { type: contentType })
  );

  const res = (await clientApi.post(
    "/upload/comment-image",
    formData
  )) as unknown as ApiResponse<{ url: string }>;

  if (!res.success) {
    throw new Error(
      res.error?.message || (isEn ? "Could not upload image" : "Không thể tải ảnh lên")
    );
  }
  return res.data.url;
}

function extractPastedImage(e: React.ClipboardEvent): File | null {
  const items = e.clipboardData?.items;
  if (!items) return null;
  for (const item of Array.from(items)) {
    if (item.type.startsWith("image/")) {
      return item.getAsFile();
    }
  }
  return null;
}

interface CommentNodeProps {
  comment: CommentItem;
  postId: string;
  visualDepth: number;
  maxVisualDepth: number;
  onFocusThread: (comment: CommentItem) => void;
  onUpdateNode: (updated: CommentItem) => void;
  onRemoveNode: (commentId: string) => void;
  onCommentCountDelta: (delta: number) => void;
}

function CommentNode({
  comment,
  postId,
  visualDepth,
  maxVisualDepth,
  onFocusThread,
  onUpdateNode,
  onRemoveNode,
  onCommentCountDelta,
}: CommentNodeProps) {
  const { user, isAdmin } = useAuth();
  const { locale, t } = useLanguage();
  const isEn = locale === "en";
  const replyFileInputRef = useRef<HTMLInputElement>(null);

  const [repliesOpen, setRepliesOpen] = useState(false);
  const [replies, setReplies] = useState<CommentItem[]>([]);
  const [repliesPage, setRepliesPage] = useState(0);
  const [repliesTotalPages, setRepliesTotalPages] = useState(0);
  const [loadingReplies, setLoadingReplies] = useState(false);

  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replyImageUrl, setReplyImageUrl] = useState<string | null>(null);
  const [uploadingReplyImage, setUploadingReplyImage] = useState(false);
  const [submittingReply, setSubmittingReply] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [submittingEdit, setSubmittingEdit] = useState(false);

  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isOwner = Boolean(user && comment.author_id && user.id === comment.author_id);
  const canDelete = !comment.is_deleted && (isOwner || isAdmin);
  const canEdit = !comment.is_deleted && isOwner;
  const canReply = !comment.is_deleted && Boolean(user);

  const fetchReplies = useCallback(
    async (pageToLoad: number, append: boolean) => {
      setLoadingReplies(true);
      setActionError(null);
      try {
        const res = (await clientApi.get(`/comments/${comment.id}/replies`, {
          params: { page: pageToLoad, limit: PAGE_LIMIT },
        })) as unknown as ApiResponse<PaginatedResponse<CommentItem>>;

        if (res.success) {
          setReplies((prev) =>
            append ? [...prev, ...res.data.items] : res.data.items
          );
          setRepliesPage(res.data.page);
          setRepliesTotalPages(res.data.total_pages);
        } else {
          setActionError(
            res.error?.message ||
              (isEn ? "Could not load replies" : "Không thể tải phản hồi")
          );
        }
      } catch {
        setActionError(isEn ? "Could not load replies" : "Không thể tải phản hồi");
      } finally {
        setLoadingReplies(false);
      }
    },
    [comment.id, isEn]
  );

  const handleToggleReplies = () => {
    if (repliesOpen) {
      setRepliesOpen(false);
      return;
    }
    setRepliesOpen(true);
    if (repliesPage === 0) {
      void fetchReplies(1, false);
    }
  };

  const handleUploadReplyImage = async (file: File) => {
    setUploadingReplyImage(true);
    setActionError(null);
    try {
      const url = await uploadCommentImage(file, isEn);
      setReplyImageUrl(url);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : isEn
            ? "Could not upload image"
            : "Không thể tải ảnh lên"
      );
    } finally {
      setUploadingReplyImage(false);
    }
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if ((!trimmed && !replyImageUrl) || submittingReply || uploadingReplyImage) {
      return;
    }

    setSubmittingReply(true);
    setActionError(null);
    try {
      const res = (await clientApi.post(`/posts/${postId}/comments`, {
        content: trimmed,
        parent_id: comment.id,
        image_url: replyImageUrl,
      })) as unknown as ApiResponse<CommentItem>;

      if (res.success) {
        const created = res.data;
        setReplyText("");
        setReplyImageUrl(null);
        setReplying(false);
        onUpdateNode({ ...comment, reply_count: comment.reply_count + 1 });
        onCommentCountDelta(1);

        if (visualDepth >= maxVisualDepth) {
          onFocusThread({ ...comment, reply_count: comment.reply_count + 1 });
        } else {
          setRepliesOpen(true);
          if (repliesPage === 0) {
            setReplies([created]);
            setRepliesPage(1);
            setRepliesTotalPages(1);
          } else {
            setReplies((prev) => [...prev, created]);
          }
        }
      } else {
        setActionError(
          res.error?.message ||
            (isEn ? "Could not post reply" : "Không thể gửi phản hồi")
        );
      }
    } catch {
      setActionError(isEn ? "Could not post reply" : "Không thể gửi phản hồi");
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = editText.trim();
    if (!trimmed || submittingEdit) return;

    setSubmittingEdit(true);
    setActionError(null);
    try {
      const res = (await clientApi.patch(`/comments/${comment.id}`, {
        content: trimmed,
      })) as unknown as ApiResponse<CommentItem>;

      if (res.success) {
        onUpdateNode(res.data);
        setEditing(false);
      } else {
        setActionError(
          res.error?.message ||
            (isEn ? "Could not update comment" : "Không thể cập nhật bình luận")
        );
      }
    } catch {
      setActionError(
        isEn ? "Could not update comment" : "Không thể cập nhật bình luận"
      );
    } finally {
      setSubmittingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    setActionError(null);
    try {
      await clientApi.delete(`/comments/${comment.id}`);
      if (comment.reply_count > 0) {
        onUpdateNode({
          ...comment,
          is_deleted: true,
          content: isEn ? "[Comment deleted]" : "[Bình luận đã bị xóa]",
          image_url: null,
          author_name: "[deleted]",
        });
      } else {
        onRemoveNode(comment.id);
        onCommentCountDelta(-1);
      }
    } catch {
      setActionError(
        isEn ? "Could not delete comment" : "Không thể xóa bình luận"
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleUpdateChild = (updatedChild: CommentItem) => {
    setReplies((prev) =>
      prev.map((item) => (item.id === updatedChild.id ? updatedChild : item))
    );
  };

  const handleRemoveChild = (childId: string) => {
    setReplies((prev) => prev.filter((item) => item.id !== childId));
    onUpdateNode({
      ...comment,
      reply_count: Math.max(0, comment.reply_count - 1),
    });
  };

  const atVisualLimit = visualDepth >= maxVisualDepth;

  return (
    <div className="space-y-2">
      <div className="group flex items-start gap-2 rounded-xl bg-muted/35 p-2.5 transition-colors hover:bg-muted/50">
        {!comment.is_deleted && comment.author_username ? (
          <Link
            href={`/u/${encodeURIComponent(comment.author_username)}`}
            className="mt-0.5 shrink-0 transition-opacity hover:opacity-80"
          >
            <Avatar size="sm">
              {comment.author_avatar_url && (
                <AvatarImage
                  src={comment.author_avatar_url}
                  alt={comment.author_name}
                  className="object-cover"
                />
              )}
              <AvatarFallback className="text-[10px] font-semibold">
                {getInitials(comment.author_name)}
              </AvatarFallback>
            </Avatar>
          </Link>
        ) : (
          <Avatar size="sm" className="mt-0.5 shrink-0">
            <AvatarFallback
              className={cn(
                "text-[10px] font-semibold",
                comment.is_deleted && "text-muted-foreground"
              )}
            >
              {comment.is_deleted ? "×" : getInitials(comment.author_name)}
            </AvatarFallback>
          </Avatar>
        )}

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              {!comment.is_deleted && comment.author_username ? (
                <Link
                  href={`/u/${encodeURIComponent(comment.author_username)}`}
                  className="truncate text-xs font-semibold text-foreground transition-colors hover:text-primary hover:underline"
                >
                  {comment.author_name}
                </Link>
              ) : (
                <span
                  className={cn(
                    "truncate text-xs font-semibold",
                    comment.is_deleted
                      ? "italic text-muted-foreground"
                      : "text-foreground"
                  )}
                >
                  {comment.author_name}
                </span>
              )}
              {comment.created_at && (
                <span className="shrink-0 text-[10px] text-muted-foreground">
                  · {formatRelativeTime(comment.created_at, isEn)}
                </span>
              )}
            </div>

            {(canEdit || canDelete) && !editing && (
              <div className="flex items-center gap-0.5 opacity-70 transition-opacity group-hover:opacity-100">
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditText(comment.content);
                      setEditing(true);
                    }}
                    className="cursor-pointer rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                    title={t.comments.edit}
                    aria-label={t.comments.edit}
                  >
                    <Pencil className="size-3" />
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => void handleDelete()}
                    disabled={deleting}
                    className="cursor-pointer rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
                    title={t.comments.delete}
                    aria-label={t.comments.delete}
                  >
                    <Trash2 className="size-3" />
                  </button>
                )}
              </div>
            )}
          </div>

          {editing ? (
            <form onSubmit={(e) => void handleSubmitEdit(e)} className="space-y-1.5 pt-0.5">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={2}
                className="w-full resize-none rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs focus:border-ring focus:outline-none"
                autoFocus
              />
              <div className="flex items-center justify-end gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => setEditing(false)}
                  className="h-6 px-2 text-[11px]"
                >
                  {t.comments.cancel}
                </Button>
                <Button
                  type="submit"
                  size="xs"
                  disabled={!editText.trim() || submittingEdit}
                  className="h-6 gap-1 px-2.5 text-[11px]"
                >
                  {submittingEdit ? (
                    <Loader2 className="size-3 animate-spin" />
                  ) : (
                    <Check className="size-3" />
                  )}
                  {t.comments.save}
                </Button>
              </div>
            </form>
          ) : (
            <>
              {comment.content && (
                <p
                  className={cn(
                    "whitespace-pre-wrap break-words text-xs leading-relaxed",
                    comment.is_deleted
                      ? "italic text-muted-foreground"
                      : "text-foreground/90"
                  )}
                >
                  {comment.is_deleted && isEn
                    ? "[Comment deleted]"
                    : comment.content}
                </p>
              )}

              {!comment.is_deleted && comment.image_url && (
                <a
                  href={comment.image_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-block overflow-hidden rounded-lg border border-border/70 bg-background/60 transition-opacity hover:opacity-90"
                  title={isEn ? "Click to view full image" : "Bấm để xem ảnh gốc"}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={comment.image_url}
                    alt={t.comments.imageAttached}
                    loading="lazy"
                    className="max-h-52 w-auto max-w-full object-contain"
                  />
                </a>
              )}
            </>
          )}

          {actionError && (
            <p className="text-[11px] text-destructive">{actionError}</p>
          )}

          {/* Action Row: Reply + Expand Replies / Continue Thread */}
          {!editing && (
            <div className="flex flex-wrap items-center gap-3 pt-0.5">
              {canReply && (
                <button
                  type="button"
                  onClick={() => setReplying((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  <CornerDownRight className="size-3" />
                  {t.comments.reply}
                </button>
              )}

              {comment.reply_count > 0 &&
                (atVisualLimit ? (
                  <button
                    type="button"
                    onClick={() => onFocusThread(comment)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                  >
                    {t.comments.continueThread} ({comment.reply_count})
                    <ArrowRight className="size-3" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleToggleReplies}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-primary/90 hover:text-primary"
                  >
                    {repliesOpen ? (
                      <>
                        <ChevronUp className="size-3" />
                        {t.comments.hideReplies}
                      </>
                    ) : (
                      <>
                        <ChevronDown className="size-3" />
                        {t.comments.viewPrefix} {comment.reply_count}{" "}
                        {t.comments.viewReplies}
                      </>
                    )}
                  </button>
                ))}
            </div>
          )}

          {/* Inline Reply Composer */}
          {replying && (
            <form
              onSubmit={(e) => void handleSubmitReply(e)}
              className="mt-2 space-y-1.5"
            >
              {replyImageUrl && (
                <div className="relative inline-block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={replyImageUrl}
                    alt={t.comments.imageAttached}
                    className="max-h-24 rounded-lg border border-border/70 object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setReplyImageUrl(null)}
                    className="absolute -top-1.5 -right-1.5 flex size-5 cursor-pointer items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow"
                    aria-label={isEn ? "Remove image" : "Gỡ ảnh"}
                  >
                    <X className="size-3" />
                  </button>
                </div>
              )}

              <div className="flex items-end gap-1.5">
                <input
                  ref={replyFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void handleUploadReplyImage(file);
                  }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => replyFileInputRef.current?.click()}
                  disabled={uploadingReplyImage}
                  className="size-7 shrink-0 rounded-full text-muted-foreground hover:text-foreground"
                  title={t.comments.attachImage}
                  aria-label={t.comments.attachImage}
                >
                  {uploadingReplyImage ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="size-3.5" />
                  )}
                </Button>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onPaste={(e) => {
                    const pasted = extractPastedImage(e);
                    if (pasted) {
                      e.preventDefault();
                      void handleUploadReplyImage(pasted);
                    }
                  }}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                      e.preventDefault();
                      void handleSubmitReply(e);
                    }
                  }}
                  placeholder={`${t.comments.replyPlaceholder} ${comment.author_name}... ${t.comments.pasteHint}`}
                  rows={2}
                  className="max-h-24 flex-1 resize-none rounded-lg border border-border/80 bg-background px-2.5 py-1.5 text-xs focus:border-ring focus:outline-none"
                  autoFocus
                />
                <Button
                  type="submit"
                  size="icon-xs"
                  disabled={
                    (!replyText.trim() && !replyImageUrl) ||
                    submittingReply ||
                    uploadingReplyImage
                  }
                  className="size-7 shrink-0 rounded-full"
                  aria-label={t.comments.reply}
                >
                  {submittingReply ? (
                    <Loader2 className="size-3 animate-spin" />
                  ) : (
                    <Send className="size-3" />
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Nested Replies with Reddit-style Vertical Collapse Line */}
      {repliesOpen && !atVisualLimit && (
        <div className="flex gap-2 pl-2">
          <button
            type="button"
            onClick={() => setRepliesOpen(false)}
            aria-label={isEn ? "Collapse thread" : "Thu gọn nhánh bình luận"}
            title={isEn ? "Collapse thread" : "Thu gọn nhánh"}
            className="group/line flex w-3 shrink-0 cursor-pointer justify-center py-1"
          >
            <span className="h-full w-0.5 rounded-full bg-border/70 transition-colors group-hover/line:bg-primary" />
          </button>

          <div className="min-w-0 flex-1 space-y-2">
            {loadingReplies && replies.length === 0 ? (
              <div className="flex items-center gap-1.5 py-2 text-[11px] text-muted-foreground">
                <Loader2 className="size-3 animate-spin" />
                {t.comments.loadingReplies}
              </div>
            ) : (
              replies.map((reply) => (
                <CommentNode
                  key={reply.id}
                  comment={reply}
                  postId={postId}
                  visualDepth={visualDepth + 1}
                  maxVisualDepth={maxVisualDepth}
                  onFocusThread={onFocusThread}
                  onUpdateNode={handleUpdateChild}
                  onRemoveNode={handleRemoveChild}
                  onCommentCountDelta={onCommentCountDelta}
                />
              ))
            )}

            {repliesPage < repliesTotalPages && (
              <button
                type="button"
                onClick={() => void fetchReplies(repliesPage + 1, true)}
                disabled={loadingReplies}
                className="inline-flex cursor-pointer items-center gap-1.5 py-1 text-[11px] font-medium text-primary hover:underline disabled:opacity-50"
              >
                {loadingReplies && <Loader2 className="size-3 animate-spin" />}
                {t.comments.loadMoreReplies}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface CommentSectionProps {
  postId: string;
  totalComments: number;
  onClose: () => void;
  onCommentCountDelta: (delta: number) => void;
}

export function CommentSection({
  postId,
  totalComments,
  onClose,
  onCommentCountDelta,
}: CommentSectionProps) {
  const { user } = useAuth();
  const { locale, t } = useLanguage();
  const isEn = locale === "en";
  const maxVisualDepth = useMaxVisualDepth();
  const rootFileInputRef = useRef<HTMLInputElement>(null);

  const [threadStack, setThreadStack] = useState<CommentItem[]>([]);
  const focusedComment = threadStack[threadStack.length - 1] ?? null;

  const [comments, setComments] = useState<CommentItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [composerText, setComposerText] = useState("");
  const [composerImageUrl, setComposerImageUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadList = useCallback(
    async (pageToLoad: number, append: boolean, focusId: string | null) => {
      setLoading(true);
      setError(null);
      try {
        const endpoint = focusId
          ? `/comments/${focusId}/replies`
          : `/posts/${postId}/comments`;

        const res = (await clientApi.get(endpoint, {
          params: { page: pageToLoad, limit: PAGE_LIMIT },
        })) as unknown as ApiResponse<PaginatedResponse<CommentItem>>;

        if (res.success) {
          setComments((prev) =>
            append ? [...prev, ...res.data.items] : res.data.items
          );
          setPage(res.data.page);
          setTotalPages(res.data.total_pages);
        } else {
          setError(
            res.error?.message ||
              (isEn ? "Could not load comments" : "Không thể tải bình luận")
          );
        }
      } catch {
        setError(
          isEn ? "Could not connect to server" : "Không thể kết nối đến máy chủ"
        );
      } finally {
        setLoading(false);
      }
    },
    [postId, isEn]
  );

  useEffect(() => {
    void loadList(1, false, focusedComment?.id ?? null);
  }, [loadList, focusedComment?.id]);

  const handleUploadRootImage = async (file: File) => {
    setUploadingImage(true);
    setError(null);
    try {
      const url = await uploadCommentImage(file, isEn);
      setComposerImageUrl(url);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? "Could not upload image"
            : "Không thể tải ảnh lên"
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmitRoot = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = composerText.trim();
    if ((!trimmed && !composerImageUrl) || !user || submitting || uploadingImage) {
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = (await clientApi.post(`/posts/${postId}/comments`, {
        content: trimmed,
        parent_id: focusedComment ? focusedComment.id : null,
        image_url: composerImageUrl,
      })) as unknown as ApiResponse<CommentItem>;

      if (res.success) {
        const created = res.data;
        setComposerText("");
        setComposerImageUrl(null);
        setComments((prev) =>
          focusedComment ? [...prev, created] : [created, ...prev]
        );
        onCommentCountDelta(1);
        if (focusedComment) {
          setThreadStack((prev) =>
            prev.map((item, idx) =>
              idx === prev.length - 1
                ? { ...item, reply_count: item.reply_count + 1 }
                : item
            )
          );
        }
      } else {
        setError(
          res.error?.message ||
            (isEn ? "Could not post comment" : "Không thể gửi bình luận")
        );
      }
    } catch {
      setError(isEn ? "Could not post comment" : "Không thể gửi bình luận");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateComment = (updated: CommentItem) => {
    setComments((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleRemoveComment = (commentId: string) => {
    setComments((prev) => prev.filter((item) => item.id !== commentId));
  };

  return (
    <section
      aria-label={t.comments.title}
      className="fixed right-4 bottom-16 z-50 flex w-[min(440px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border/80 bg-card/95 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4 duration-200 lg:bottom-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          {focusedComment ? (
            <button
              type="button"
              onClick={() => setThreadStack((prev) => prev.slice(0, -1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full px-1.5 py-0.5 text-xs font-medium text-primary hover:bg-accent"
            >
              <ArrowLeft className="size-3.5" />
              {t.comments.back}
            </button>
          ) : (
            <MessageCircle className="size-4 shrink-0 text-muted-foreground" />
          )}
          <h3 className="truncate text-sm font-semibold">
            {focusedComment ? (
              <span>
                {t.comments.threadOf} {focusedComment.author_name}
              </span>
            ) : (
              <>
                {t.comments.title}{" "}
                <span className="font-normal text-muted-foreground">
                  ({totalComments})
                </span>
              </>
            )}
          </h3>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={onClose}
          className="rounded-full text-muted-foreground hover:text-foreground"
          aria-label={isEn ? "Close comments" : "Đóng hộp bình luận"}
        >
          <X className="size-3.5" />
        </Button>
      </div>

      {/* Focused Parent Context Banner */}
      {focusedComment && (
        <div className="border-b border-border/60 bg-muted/40 px-4 py-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
            <span>{focusedComment.author_name}</span>
            <span className="font-normal text-muted-foreground">
              ({t.comments.level} {focusedComment.depth})
            </span>
          </div>
          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
            {focusedComment.content || t.comments.imageAttached}
          </p>
        </div>
      )}

      {/* Comments List */}
      <ScrollArea className="max-h-[26rem] min-h-44 px-3.5 py-3">
        {loading && comments.length === 0 ? (
          <div className="flex h-36 items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            {t.comments.loading}
          </div>
        ) : error && comments.length === 0 ? (
          <div className="flex h-36 flex-col items-center justify-center gap-2 text-center">
            <p className="text-xs text-destructive">{error}</p>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => void loadList(1, false, focusedComment?.id ?? null)}
              className="rounded-full"
            >
              {t.blog.retry}
            </Button>
          </div>
        ) : comments.length === 0 ? (
          <div className="flex h-36 flex-col items-center justify-center gap-1.5 text-center">
            <MessageCircle className="size-6 text-muted-foreground/40" />
            <p className="text-xs font-medium text-foreground/80">
              {focusedComment ? t.comments.emptyReplies : t.comments.empty}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {t.comments.emptyHint}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {comments.map((comment) => (
              <CommentNode
                key={comment.id}
                comment={comment}
                postId={postId}
                visualDepth={0}
                maxVisualDepth={maxVisualDepth}
                onFocusThread={(target) =>
                  setThreadStack((prev) => [...prev, target])
                }
                onUpdateNode={handleUpdateComment}
                onRemoveNode={handleRemoveComment}
                onCommentCountDelta={onCommentCountDelta}
              />
            ))}

            {page < totalPages && (
              <div className="pt-1 text-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() =>
                    void loadList(page + 1, true, focusedComment?.id ?? null)
                  }
                  disabled={loading}
                  className="rounded-full text-xs text-primary"
                >
                  {loading && <Loader2 className="size-3 animate-spin" />}
                  {t.comments.loadMore}
                </Button>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      {/* Comment Composer */}
      <div className="border-t border-border/70 bg-muted/20 p-3">
        {error && comments.length > 0 && (
          <p className="mb-1.5 text-[11px] text-destructive">{error}</p>
        )}
        {user ? (
          <form
            onSubmit={(e) => void handleSubmitRoot(e)}
            className="space-y-2"
          >
            {composerImageUrl && (
              <div className="relative inline-block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={composerImageUrl}
                  alt={t.comments.imageAttached}
                  className="max-h-24 rounded-lg border border-border/70 object-contain"
                />
                <button
                  type="button"
                  onClick={() => setComposerImageUrl(null)}
                  className="absolute -top-1.5 -right-1.5 flex size-5 cursor-pointer items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow"
                  aria-label={isEn ? "Remove image" : "Gỡ ảnh"}
                >
                  <X className="size-3" />
                </button>
              </div>
            )}

            <div className="flex items-end gap-1.5">
              <input
                ref={rootFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void handleUploadRootImage(file);
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => rootFileInputRef.current?.click()}
                disabled={uploadingImage}
                className="size-9 shrink-0 rounded-full text-muted-foreground hover:text-foreground"
                title={t.comments.attachImage}
                aria-label={t.comments.attachImage}
              >
                {uploadingImage ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ImagePlus className="size-4" />
                )}
              </Button>
              <textarea
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                onPaste={(e) => {
                  const pasted = extractPastedImage(e);
                  if (pasted) {
                    e.preventDefault();
                    void handleUploadRootImage(pasted);
                  }
                }}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                    e.preventDefault();
                    void handleSubmitRoot(e);
                  }
                }}
                placeholder={
                  focusedComment
                    ? `${t.comments.replyPlaceholder} ${focusedComment.author_name}... ${t.comments.pasteHint}`
                    : t.comments.placeholder
                }
                rows={2}
                className="max-h-24 flex-1 resize-none rounded-xl border border-border/70 bg-background px-3 py-2 text-xs leading-relaxed focus:border-ring focus:outline-none"
              />
              <Button
                type="submit"
                size="icon-sm"
                disabled={
                  (!composerText.trim() && !composerImageUrl) ||
                  submitting ||
                  uploadingImage
                }
                className="size-9 shrink-0 rounded-full"
                aria-label={t.comments.title}
              >
                {submitting ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Send className="size-3.5" />
                )}
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-muted-foreground">
              {t.comments.loginPrompt}
            </span>
            <Button size="xs" className="rounded-full px-3" asChild>
              <Link href="/auth/login">{t.nav.login}</Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
