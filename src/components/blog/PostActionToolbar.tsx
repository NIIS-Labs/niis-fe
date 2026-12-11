"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, Check, Heart, Link2, MessageCircle, Share2 } from "lucide-react";

import { CommentSection } from "@/components/blog/CommentSection";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import clientApi from "@/lib/clientApi";
import { cn } from "@/lib/utils";
import type { ApiResponse, LikeResponse, SaveResponse } from "@/types";

interface PostActionToolbarProps {
  postId: string;
  postTitle: string;
  postSlug: string;
  initialLiked: boolean;
  initialLikeCount: number;
  initialSaved: boolean;
  initialSaveCount: number;
  initialCommentCount: number;
}

export function PostActionToolbar({
  postId,
  postTitle,
  postSlug,
  initialLiked,
  initialLikeCount,
  initialSaved,
  initialSaveCount,
  initialCommentCount,
}: PostActionToolbarProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { locale, t } = useLanguage();
  const isEn = locale === "en";

  const [liked, setLiked] = useState(initialLiked);
  const [likePulse, setLikePulse] = useState(false);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [likeLoading, setLikeLoading] = useState(false);

  const [saved, setSaved] = useState(initialSaved);
  const [savePulse, setSavePulse] = useState(false);
  const [saveCount, setSaveCount] = useState(initialSaveCount);
  const [saveLoading, setSaveLoading] = useState(false);

  const [commentOpen, setCommentOpen] = useState(false);
  const [commentCount, setCommentCount] = useState(initialCommentCount);

  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setLiked(initialLiked);
    setLikeCount(initialLikeCount);
    setSaved(initialSaved);
    setSaveCount(initialSaveCount);
    setCommentCount(initialCommentCount);
  }, [
    postId,
    initialLiked,
    initialLikeCount,
    initialSaved,
    initialSaveCount,
    initialCommentCount,
  ]);

  useEffect(() => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      setCanNativeShare(true);
    }
  }, []);

  const handleToggleLike = async () => {
    if (!user) {
      router.push("/auth/login");
      return;
    }
    if (likeLoading) return;

    const prevLiked = liked;
    const prevCount = likeCount;
    const nextLiked = !prevLiked;

    setLiked(nextLiked);
    setLikeCount(Math.max(0, prevCount + (nextLiked ? 1 : -1)));
    setLikeLoading(true);

    if (nextLiked) {
      setLikePulse(true);
      window.setTimeout(() => setLikePulse(false), 550);
    }

    try {
      const res = (nextLiked
        ? await clientApi.post(`/posts/${postId}/like`)
        : await clientApi.delete(`/posts/${postId}/like`)) as unknown as ApiResponse<LikeResponse>;

      if (res.success) {
        setLiked(res.data.liked);
        setLikeCount(res.data.like_count);
      } else {
        setLiked(prevLiked);
        setLikeCount(prevCount);
      }
    } catch {
      setLiked(prevLiked);
      setLikeCount(prevCount);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleToggleSave = async () => {
    if (!user) {
      router.push("/auth/login");
      return;
    }
    if (saveLoading) return;

    const prevSaved = saved;
    const prevCount = saveCount;
    const nextSaved = !prevSaved;

    setSaved(nextSaved);
    setSaveCount(Math.max(0, prevCount + (nextSaved ? 1 : -1)));
    setSaveLoading(true);

    if (nextSaved) {
      setSavePulse(true);
      window.setTimeout(() => setSavePulse(false), 550);
    }

    try {
      const res = (nextSaved
        ? await clientApi.post(`/posts/${postId}/save`)
        : await clientApi.delete(`/posts/${postId}/save`)) as unknown as ApiResponse<SaveResponse>;

      if (res.success) {
        setSaved(res.data.saved);
        setSaveCount(res.data.save_count);
      } else {
        setSaved(prevSaved);
        setSaveCount(prevCount);
      }
    } catch {
      setSaved(prevSaved);
      setSaveCount(prevCount);
    } finally {
      setSaveLoading(false);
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
          aria-label={isEn ? "Share post" : "Chia sẻ bài viết"}
          title={isEn ? "Share" : "Chia sẻ"}
          className="size-10 rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Share2 className="size-[1.1rem]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align="center" sideOffset={10} className="w-52">
        <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
          {t.actions.shareTitle}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => void handleCopyLink()} className="cursor-pointer">
          {copied ? (
            <>
              <Check className="size-4 text-emerald-500" />
              <span className="text-emerald-600 dark:text-emerald-400">
                {t.actions.copiedLink}
              </span>
            </>
          ) : (
            <>
              <Link2 className="size-4" />
              <span>{t.actions.copyLink}</span>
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
          <span>{t.actions.shareFacebook}</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => handleShareExternal("x")}
          className="cursor-pointer"
        >
          <span className="flex size-4 items-center justify-center text-xs font-bold">
            𝕏
          </span>
          <span>{t.actions.shareX}</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => handleShareExternal("linkedin")}
          className="cursor-pointer"
        >
          <span className="flex size-4 items-center justify-center text-[11px] font-bold">
            in
          </span>
          <span>{t.actions.shareLinkedIn}</span>
        </DropdownMenuItem>

        {canNativeShare && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => void handleNativeShare()}
              className="cursor-pointer"
            >
              <Share2 className="size-4" />
              <span>{t.actions.shareNative}</span>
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
        aria-label={isEn ? "Post interaction toolbar" : "Công cụ tương tác bài viết"}
        className="hidden lg:sticky lg:top-28 lg:block lg:self-start"
      >
        <div className="flex flex-col items-center gap-1.5 rounded-full border border-border/70 bg-card/85 p-1.5 shadow-sm backdrop-blur-md">
          {/* Like */}
          <div className="flex flex-col items-center">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => void handleToggleLike()}
              disabled={likeLoading}
              aria-pressed={liked}
              aria-label={
                liked
                  ? isEn
                    ? "Unlike post"
                    : "Bỏ thích bài viết"
                  : isEn
                    ? "Like post"
                    : "Thích bài viết"
              }
              title={
                liked
                  ? isEn
                    ? "Unlike"
                    : "Bỏ thích"
                  : isEn
                    ? "Like"
                    : "Thích"
              }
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
              aria-label={isEn ? "Open comments" : "Mở hộp bình luận"}
              title={isEn ? "Comments" : "Bình luận"}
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
              {commentCount}
            </span>
          </div>

          <Separator className="w-6" />

          {/* Save / Bookmark */}
          <div className="flex flex-col items-center">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => void handleToggleSave()}
              disabled={saveLoading}
              aria-pressed={saved}
              aria-label={
                saved
                  ? isEn
                    ? "Unsave post"
                    : "Bỏ lưu bài viết"
                  : isEn
                    ? "Save post"
                    : "Lưu bài viết"
              }
              title={
                saved
                  ? isEn
                    ? "Unsave"
                    : "Bỏ lưu"
                  : isEn
                    ? "Save post"
                    : "Lưu bài viết"
              }
              className={cn(
                "relative size-10 rounded-full transition-all duration-200",
                saved
                  ? "bg-amber-500/12 text-amber-500 hover:bg-amber-500/20 hover:text-amber-500"
                  : "text-muted-foreground hover:bg-accent hover:text-amber-500"
              )}
            >
              <Bookmark
                className={cn(
                  "size-[1.15rem] transition-transform duration-300 ease-out",
                  saved && "fill-amber-500 text-amber-500",
                  savePulse && "scale-125"
                )}
              />
            </Button>
            <span
              className={cn(
                "pb-1 text-[11px] font-medium tabular-nums transition-colors",
                saved ? "text-amber-500" : "text-muted-foreground"
              )}
            >
              {saveCount}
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
          onClick={() => void handleToggleLike()}
          disabled={likeLoading}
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
          <span className="tabular-nums">{commentCount}</span>
        </Button>

        <div className="h-4 w-px bg-border/70" />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => void handleToggleSave()}
          disabled={saveLoading}
          aria-pressed={saved}
          aria-label={
            saved
              ? isEn
                ? "Unsave post"
                : "Bỏ lưu bài viết"
              : isEn
                ? "Save post"
                : "Lưu bài viết"
          }
          className={cn(
            "relative h-9 rounded-full px-3 text-xs",
            saved ? "text-amber-500" : "text-muted-foreground"
          )}
        >
          <Bookmark
            className={cn(
              "size-4 transition-transform duration-300",
              saved && "fill-amber-500 text-amber-500",
              savePulse && "scale-125"
            )}
          />
          <span className="tabular-nums">{saveCount}</span>
        </Button>

        <div className="h-4 w-px bg-border/70" />

        {renderShareMenu("top")}
      </div>

      {/* Floating Reddit-style Nested Comment Drawer */}
      {commentOpen && (
        <CommentSection
          postId={postId}
          totalComments={commentCount}
          onClose={() => setCommentOpen(false)}
          onCommentCountDelta={(delta) =>
            setCommentCount((prev) => Math.max(0, prev + delta))
          }
        />
      )}
    </>
  );
}
