import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import { prisma } from "../config/prisma.js";
import type { Comment, Post } from "../generated/prisma/client.js";
import { Prisma } from "../generated/prisma/client.js";
interface CommentPost {
  ok: boolean;
  comments?: Array<Comment>;
}

interface PostLove {
  ok: boolean;
  loved?: boolean;
}

// something new I learned to do, instead of creating type for each return, this is an generic return type, if you want to return more data, declare the type in place of T .
// also too lazy to refactor rest of the code, so I'l let them be. I'll spare them from eradicating them from existence ;p
interface QueryReturn<T = unknown> {
  ok: boolean;
  data?: T;
}

interface PostTitleQueryResponse {
  ok: boolean;
  posts?: Array<{
    id: number;
    title: string;
    createdAt: Date;
    author: {
      username: string;
    };
  }>;
}

class Queries {
  // published posts, one page at a time, newest first.
  // only sends the start of the markdown (for the excerpt) and counts, not full content/comments
  // the cursor is the last post the client has ("<createdAt ISO>_<id>"). comparing on
  // createdAt and id still works if that post was unpublished or deleted in the meantime
  async getPublishedPosts(cursor?: { createdAt: Date; id: number }, take = 10) {
    try {
      const rows = await prisma.post.findMany({
        where: {
          published: true,
          ...(cursor
            ? {
                OR: [
                  { createdAt: { lt: cursor.createdAt } },
                  { createdAt: cursor.createdAt, id: { lt: cursor.id } },
                ],
              }
            : {}),
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: take + 1, // one extra tells us whether another page exists
        select: {
          id: true,
          title: true,
          createdAt: true,
          viewCount: true,
          authorId: true,
          content: true,
          _count: { select: { loves: true, comments: true } },
        },
      });
      const hasMore = rows.length > take;
      const page = hasMore ? rows.slice(0, take) : rows;
      const last = page.at(-1);
      return {
        posts: page.map(({ content, ...post }) => ({
          ...post,
          excerpt: content.slice(0, 600),
          // same rule as the post page: ~200 words a minute, at least 1
          readMinutes: Math.max(
            1,
            Math.round(content.split(/\s+/).filter(Boolean).length / 200),
          ),
        })),
        nextCursor:
          last && hasMore ? `${last.createdAt.toISOString()}_${last.id}` : null,
      };
    } catch (e) {
      console.error(e);
      return undefined;
    }
  }

  // totals and top posts for the sidebar, footer and "Most Read" list
  async getSiteStats() {
    try {
      const published = { published: true };
      const listFields = {
        id: true,
        title: true,
        createdAt: true,
        viewCount: true,
        _count: { select: { loves: true } },
      };
      const [postAgg, loves, comments, mostRead, mostLoved, latest] =
        await Promise.all([
          prisma.post.aggregate({
            where: published,
            _count: { _all: true },
            _sum: { viewCount: true },
          }),
          prisma.postLove.count({ where: { post: published } }),
          prisma.comment.count({ where: { post: published } }),
          prisma.post.findMany({
            where: published,
            orderBy: { viewCount: "desc" },
            take: 3,
            select: listFields,
          }),
          prisma.post.findMany({
            where: published,
            orderBy: { loves: { _count: "desc" } },
            take: 3,
            select: listFields,
          }),
          prisma.post.findMany({
            where: published,
            orderBy: { createdAt: "desc" },
            take: 4,
            select: listFields,
          }),
        ]);
      return {
        totals: {
          posts: postAgg._count._all,
          reads: postAgg._sum.viewCount ?? 0,
          loves,
          comments,
        },
        mostRead,
        mostLoved,
        latest,
      };
    } catch (e) {
      console.error(e);
      return undefined;
    }
  }

  async getPost(postId: number) {
    try {
      const post = await prisma.post.findUniqueOrThrow({
        where: { id: postId },
        include: {
          _count: {
            select: {
              loves: true,
            },
          },
          author: {
            select: { id: true, username: true, role: true }, // no password or email in public responses
          },
          comments: {
            select: {
              id: true,
              postId: true,
              postedAt: true,
              content: true,
              author: {
                select: { id: true, username: true, role: true },
              },
            },
          },
        },
      });
      if (post.published) {
        await prisma.post.update({
          where: { id: postId },
          data: { viewCount: { increment: 1 } },
        });
        return { found: true, published: true, post: post };
      }
      return { found: true, published: false };
    } catch (e) {
      return { found: false };
    }
  }

  async addnewComment(
    postid: number,
    commentContent: string,
    authorId: number,
  ): Promise<CommentPost> {
    try {
      const post = await prisma.post.findUniqueOrThrow({
        where: { id: postid },
      });
      if (!post.published) return { ok: false };
      const comment = await prisma.comment.create({
        data: { postId: postid, content: commentContent, authorId: authorId },
      });
      if (comment) return { ok: true };
      return { ok: false };
    } catch (e) {
      console.error(e);
      return { ok: false };
    }
  }

  async lovePost(postId: number, authorId: number): Promise<PostLove> {
    try {
      const postLove = await prisma.postLove.create({
        data: {
          postId: postId,
          authorId: authorId,
        },
      });
      return { ok: true, loved: true };
    } catch (e: unknown) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code == "P2002"
      ) {
        try {
          const postLove = await prisma.postLove.delete({
            where: { postId_authorId: { postId, authorId } },
          });
          return { ok: true, loved: false };
        } catch (e) {
          console.log("Error deleting Love", e);
          return { ok: false };
        }
      }
      console.log("Error Loving this post", e);
      return { ok: false };
    }
  }
  async checkIfLoved(postId: number, authorId: number) {
    try {
      const isLoveCheck = await prisma.postLove.findUnique({
        where: {
          postId_authorId: {
            postId: postId,
            authorId: authorId,
          },
        },
      });
      if (!isLoveCheck) return { ok: false };
      return { ok: true };
    } catch (e) {
      console.log(e);
      return { ok: false };
    }
  }
  async getComment(commentId: number) {
    try {
      const comment = await prisma.comment.findUniqueOrThrow({
        where: { id: commentId },
      });
      return { ok: true, comment: comment, autherId: comment.authorId };
    } catch (e: unknown) {
      return { ok: false, error: e };
    }
  }
  async deleteComment(commentId: number) {
    try {
      const comment = await prisma.comment.delete({ where: { id: commentId } });
      if (!comment) return { ok: false };
      return { ok: true, comment: comment };
    } catch (e: unknown) {
      return { ok: false, error: e };
    }
  }

  async getPostComments(postId: number): Promise<CommentPost> {
    try {
      const comments = await prisma.comment.findMany({
        orderBy: {
          postedAt: "desc",
        },
        where: { postId: postId },
        include: {
          author: {
            select: { id: true, username: true, role: true }, // no password or email in public responses
          },
        },
      });
      return { ok: true, comments: comments };
    } catch (e) {
      console.error(e);
      return { ok: false };
    }
  }

  async getSearchTitle(searchQuery: string): Promise<PostTitleQueryResponse> {
    const blogs = await prisma.post.findMany({
      take: 5,
      where: {
        published: true, // don't show draft titles in public search
        title: {
          contains: searchQuery,
          mode: "insensitive",
        },
      },
      select: {
        id: true,
        title: true,
        createdAt: true,
        author: {
          select: {
            username: true,
          },
        },
      },
    });
    if (!blogs) return { ok: false };

    return { ok: true, posts: blogs };
  }

  async signUpNewsLetter(
    email: string,
    token: string,
  ): Promise<QueryReturn<{ duplicate: boolean }>> {
    try {
      await prisma.newsSubscribers.create({
        data: {
          email: email,
          userToken: token,
        },
      });
      return { ok: true };
    } catch (e) {
      if (e instanceof PrismaClientKnownRequestError && e.code == "P2002") {
        return { ok: false, data: { duplicate: true } };
      }
      console.error(e);
      return { ok: false, data: { duplicate: false } };
    }
  }
}

const queries = new Queries();

export default queries;
