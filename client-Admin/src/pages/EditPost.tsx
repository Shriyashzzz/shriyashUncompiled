import { Navigate, useParams } from "react-router";
import useFetch from "../hooks/useFetch";
import { PostEditor } from "../components/PostEditor";
import {
  CommentModeration,
  type AdminComment,
} from "../components/CommentModeration";
import { Loading } from "../components/Loading";

type AdminPost = Omit<Post, "comments"> & { comments: AdminComment[] };

export function EditPost() {
  const { postId } = useParams();
  const { data, loading, error } = useFetch<{ post: AdminPost }>(
    `/api/admin/posts/getpost/${postId}`,
    {
      credentials: "include",
    },
  );

  if (error) {
    return (
      <Navigate
        to="/error"
        state={{
          title: "Couldn't open that post",
          message: "It may have been deleted.",
        }}
        replace
      />
    );
  }
  if (loading || !data?.post) return <Loading label="Opening the post..." />;

  // key resets the editor when switching posts
  return (
    <PostEditor key={data.post.id} post={data.post as unknown as Post}>
      <CommentModeration initial={data.post.comments ?? []} />
    </PostEditor>
  );
}
