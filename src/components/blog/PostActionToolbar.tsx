"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Heart,
  Link2,
  MessageCircle,
  Send,
  Share2,
  Trash2,
  X,
} from "lucide-react";

import { useAuth } from "@/components/providers/AuthProvider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface LocalComment {
  id: string;
  authorName: string;
  authorUsername: string;
  content: string;
  createdAt: string;
}

interface PostActionToolbarProps {
  postId: string;
  postTitle: string;
  postSlug: string;
  initialLikeCount: number;
  initialCommentCount: number;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "U";
}

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  );
  if (diffSec < 60) return "Vừa xong";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  return new Date(iso).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function PostActionToolbar({
  postId,
  postTitle,
  postSlug,
  initialLikeCount,
  initialCommentCount,
}: PostActionToolbarProps) {
  const { user } = useAuth();

  const likeStorageKey = `niis_post_liked_${postId}`;
  const commentsStorageKey = `niis_post_comments_${postId}`;

  const [liked, setLiked] = useState(false);
  const [likePulse, setLikePulse] = useState(false);
  const [likeCount, setLikeCount] = useState(initialLikeCount);

  const [commentOpen, setCommentOpen] = useState(false);
  const [comments, setComments] = useState<LocalComment[]>([]);
  const [commentInput, setCommentInput] = useState("");

  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  // Hydrate persisted like & local comments on mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const storedLike = window.localStorage.getItem(likeStorageKey);
        if (storedLike === "1") {
          setLiked(true);
          setLikeCount((prev) => Math.max(prev, initialLikeCount + 1));
        }

        const storedComments = window.localStorage.getItem(commentsStorageKey);
        if (storedComments) {
          const parsed = JSON.parse(storedComments) as LocalComment[];
          if (Array.isArray(parsed)) {
            setComments(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      }

      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        setCanNativeShare(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [likeStorageKey, commentsStorageKey, initialLikeCount]);

  const totalComments = initialCommentCount + comments.length;

  const handleToggleLike = () => {
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikeCount((prev) => Math.max(0, prev + (nextLiked ? 1 : -1)));

    if (nextLiked) {
      setLikePulse(true);
      window.setTimeout(() => setLikePulse(false), 550);
    }

    try {
      if (nextLiked) {
        window.localStorage.setItem(likeStorageKey, "1");
      } else {
        window.localStorage.removeItem(likeStorageKey);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    const text = commentInput.trim();
    if (!text || !user) return;

    const newComment: LocalComment = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      authorName: user.display_name || user.username,
      authorUsername: user.username,
      content: text,
      createdAt: new Date().toISOString(),
    };

    const nextComments = [newComment, ...comments];
    setComments(nextComments);
    setCommentInput("");

    try {
      window.localStorage.setItem(
        commentsStorageKey,
        JSON.stringify(nextComments)
      );
    } catch {
      // Ignore storage errors
    }
  };

  const handleDeleteComment = (commentId: string) => {
    const nextComments = comments.filter((c) => c.id !== commentId);
    setComments(nextComments);
    try {
      window.localStorage.setItem(
        commentsStorageKey,
        JSON.stringify(nextComments)
      );
    } catch {
      // Ignore storage errors
    }
  };

  const getShareUrl = () => {
    if (typeof window !== "undefined") {
      return window.location.href;
    }
    return `https://niis.is-a.dev/blog/${postSlug}`;
  };

  const handleCopyLink = async () => {
    const url = getShareUrl();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement("input");
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleShareExternal = (platform: "x" | "facebook" | "linkedin") => {
    const url = encodeURIComponent(getShareUrl());
    const text = encodeURIComponent(postTitle);

    const targetMap = {
      x: `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
    };

    window.open(targetMap[platform], "_blank", "noopener,noreferrer,width=600,height=520");
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({
        title: postTitle,
        url: getShareUrl(),
      });
    } catch {
      // User cancelled share
    }
  };

  const renderShareMenu = (side: "left" | "top") => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Chia sẻ bài viết"
          title="Chia sẻ"
          className="size-10 rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Share2 className="size-[1.1rem]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align="center" sideOffset={10} className="w-52">
        <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
          Chia sẻ bài viết
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => void handleCopyLink()} className="cursor-pointer">
          {copied ? (
            <>
              <Check className="size-4 text-emerald-500" />
              <span className="text-emerald-600 dark:text-emerald-400">
                Đã sao chép liên kết
              </span>
            </>
          ) : (
            <>
              <Link2 className="size-4" />
              <span>Sao chép liên kết</span>
            </>
          )}
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => handleShareExternal("facebook")}
          className="cursor-pointer"
        >
          <span className="flex size-4 items-center justify-center text-xs font-bold">
            f
          </span>
          <span>Chia sẻ lên Facebook</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => handleShareExternal("x")}
          className="cursor-pointer"
        >
          <span className="flex size-4 items-center justify-center text-xs font-bold">
            𝕏
          </span>
          <span>Chia sẻ lên X</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => handleShareExternal("linkedin")}
          className="cursor-pointer"
        >
          <span className="flex size-4 items-center justify-center text-[11px] font-bold">
            in
          </span>
          <span>Chia sẻ lên LinkedIn</span>
        </DropdownMenuItem>

        {canNativeShare && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => void handleNativeShare()}
              className="cursor-pointer"
            >
              <Share2 className="size-4" />
              <span>Chia sẻ qua thiết bị...</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <>
      {/* Desktop: Vertical Sticky Toolbar on the Right */}
      <aside
        aria-label="Công cụ tương tác bài viết"
        className="hidden lg:block"
      >
        <div className="sticky top-28 flex flex-col items-center gap-1.5 rounded-full border border-border/70 bg-card/85 p-1.5 shadow-sm backdrop-blur-md">
          {/* Like */}
          <div className="flex flex-col items-center">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={handleToggleLike}
              aria-pressed={liked}
              aria-label={liked ? "Bỏ thích bài viết" : "Thích bài viết"}
              title={liked ? "Bỏ thích" : "Thích"}
              className={cn(
                "relative size-10 rounded-full transition-all duration-200",
                liked
                  ? "bg-rose-500/12 text-rose-500 hover:bg-rose-500/20 hover:text-rose-500"
                  : "text-muted-foreground hover:bg-accent hover:text-rose-500"
              )}
            >
              {likePulse && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded-full border-2 border-rose-500/70 animate-ping"
                />
              )}
              <Heart
                className={cn(
                  "size-[1.15rem] transition-transform duration-300 ease-out",
                  liked && "fill-rose-500 text-rose-500",
                  likePulse && "scale-125"
                )}
              />
            </Button>
            <span
              className={cn(
                "pb-1 text-[11px] font-medium tabular-nums transition-colors",
                liked ? "text-rose-500" : "text-muted-foreground"
              )}
            >
              {likeCount}
            </span>
          </div>

          <Separator className="w-6" />

          {/* Comment */}
          <div className="flex flex-col items-center">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setCommentOpen((prev) => !prev)}
              aria-expanded={commentOpen}
              aria-label="Mở hộp bình luận"
              title="Bình luận"
              className={cn(
                "size-10 rounded-full transition-all duration-200",
                commentOpen
                  ? "bg-primary/10 text-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <MessageCircle
                className={cn(
                  "size-[1.15rem]",
                  commentOpen && "fill-foreground/15"
                )}
              />
            </Button>
            <span className="pb-1 text-[11px] font-medium tabular-nums text-muted-foreground">
              {totalComments}
            </span>
          </div>

          <Separator className="w-6" />

          {/* Share */}
          {renderShareMenu("left")}
        </div>
      </aside>

      {/* Mobile / Tablet: Compact Floating Pill at Bottom Center */}
      <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-border/70 bg-card/90 px-2 py-1 shadow-lg backdrop-blur-md lg:hidden">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleToggleLike}
          aria-pressed={liked}
          className={cn(
            "relative h-9 rounded-full px-3 text-xs",
            liked ? "text-rose-500" : "text-muted-foreground"
          )}
        >
          <Heart
            className={cn(
              "size-4 transition-transform duration-300",
              liked && "fill-rose-500 text-rose-500",
              likePulse && "scale-125"
            )}
          />
          <span className="tabular-nums">{likeCount}</span>
        </Button>

        <div className="h-4 w-px bg-border/70" />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setCommentOpen((prev) => !prev)}
          aria-expanded={commentOpen}
          className={cn(
            "h-9 rounded-full px-3 text-xs",
            commentOpen ? "text-foreground" : "text-muted-foreground"
          )}
        >
          <MessageCircle className="size-4" />
          <span className="tabular-nums">{totalComments}</span>
        </Button>

        <div className="h-4 w-px bg-border/70" />

        {renderShareMenu("top")}
      </div>

      {/* Floating Comment Box at Bottom-Right Corner */}
      {commentOpen && (
        <section
          aria-label="Hộp bình luận"
          className="fixed right-4 bottom-16 z-50 flex w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border/80 bg-card/95 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4 duration-200 lg:bottom-5"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
            <div className="flex items-center gap-2">
              <MessageCircle className="size-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold">
                Bình luận{" "}
                <span className="font-normal text-muted-foreground">
                  ({totalComments})
                </span>
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => setCommentOpen(false)}
              className="rounded-full text-muted-foreground hover:text-foreground"
              aria-label="Đóng hộp bình luận"
            >
              <X className="size-3.5" />
            </Button>
          </div>

          {/* Comments List */}
          <ScrollArea className="max-h-72 min-h-40 px-4 py-3">
            {comments.length === 0 ? (
              <div className="flex h-32 flex-col items-center justify-center gap-1.5 text-center">
                <MessageCircle className="size-6 text-muted-foreground/40" />
                <p className="text-xs font-medium text-foreground/80">
                  Chưa có bình luận nào
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Hãy là người đầu tiên chia sẻ suy nghĩ của bạn.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {comments.map((comment) => {
                  const isOwner = user?.username === comment.authorUsername;
                  return (
                    <div
                      key={comment.id}
                      className="group flex items-start gap-2.5 rounded-xl bg-muted/40 p-2.5"
                    >
                      <Avatar size="sm" className="mt-0.5">
                        <AvatarFallback className="text-[10px] font-semibold">
                          {getInitials(comment.authorName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-foreground">
                            {comment.authorName}
                          </span>
                          <div className="flex items-center gap-1">
                            <span className="shrink-0 text-[10px] text-muted-foreground">
                              {formatRelativeTime(comment.createdAt)}
                            </span>
                            {isOwner && (
                              <button
                                type="button"
                                onClick={() => handleDeleteComment(comment.id)}
                                className="cursor-pointer rounded p-0.5 text-muted-foreground/70 opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                                title="Xóa bình luận"
                                aria-label="Xóa bình luận"
                              >
                                <Trash2 className="size-3" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-foreground/90">
                          {comment.content}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>

          {/* Comment Composer */}
          <div className="border-t border-border/70 bg-muted/20 p-3">
            {user ? (
              <form onSubmit={handleAddComment} className="flex items-end gap-2">
                <textarea
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                      e.preventDefault();
                      handleAddComment(e);
                    }
                  }}
                  placeholder="Viết bình luận của bạn..."
                  rows={2}
                  className="max-h-24 flex-1 resize-none rounded-xl border border-border/70 bg-background px-3 py-2 text-xs leading-relaxed focus:border-ring focus:outline-none"
                />
                <Button
                  type="submit"
                  size="icon-sm"
                  disabled={!commentInput.trim()}
                  className="size-9 shrink-0 rounded-full"
                  aria-label="Gửi bình luận"
                >
                  <Send className="size-3.5" />
                </Button>
              </form>
            ) : (
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">
                  Đăng nhập để tham gia bình luận
                </span>
                <Button size="xs" className="rounded-full px-3" asChild>
                  <Link href="/auth/login">Đăng nhập</Link>
                </Button>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
