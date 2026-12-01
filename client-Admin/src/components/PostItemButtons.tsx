import { useState } from "react";
import { Switch } from "./Switch";

interface Props {
  post: Post;
  onChange?: (published: boolean) => void;
}

// publish switch for one post. flips right away and flips back if the request fails
export function PostItemButton({ post, onChange }: Props) {
  const [published, setPublished] = useState(post.published);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const changePublishStatus = async (next: boolean) => {
    setPublished(next);
    onChange?.(next);
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/posts/update/${post.id}`, {
        credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: next }),
      });
      if (!response.ok) throw new Error(String(response.status));
    } catch {
      setPublished(!next);
      onChange?.(!next);
      setError("Didn't save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <span className="inline-flex items-center gap-2">
      <Switch
        checked={published}
        onCheckedChange={changePublishStatus}
        disabled={saving}
        label={`${published ? "Unpublish" : "Publish"} "${post.title}"`}
      />
      {error && (
        <span role="alert" className="text-down text-xs">
          {error}
        </span>
      )}
    </span>
  );
}
