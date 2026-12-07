import { type Request, type Response, type NextFunction } from "express";
import queries from "../models/queries.js";
import _ from "lodash";
import { validationResult, matchedData, body, param } from "express-validator";
import { AppError } from "../ultility/error.js";
import { guestCommentValidators } from "../ultility/guest.js";
import type { Actor } from "../models/queries.js";

const newCommentValidator = [
  body("commentContent")
    .trim()
    .notEmpty()
    .withMessage("Comment Cannot be empty!")
    .custom(async (value) => {
      if (value.length > 300) {
        throw new Error("Error: Length exceeds 300 charachter");
      }
      return true;
    }),
  param("postId").notEmpty().withMessage("PostId parameter not found"),
  ...guestCommentValidators,
];
const newCommentController = [
  ...newCommentValidator,
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });
    const { commentContent, postId, guestName, guestEmail, guestWebsite } =
      matchedData(req);
    const intPostId = _.toInteger(postId);
    // signed-in readers comment as themselves, everyone else as a guest
    const by: Actor = req.user
      ? { authorId: req.user.id }
      : { guestName, guestEmail, guestWebsite: guestWebsite || null };
    const response = await queries.addnewComment(intPostId, commentContent, by);
    if (response.ok) {
      const allComments = (await queries.getPostComments(intPostId)).comments;
      res.status(200).json({
        message: "Comment Added",
        comments: allComments,
      });
    } else {
      res.status(500).json({
        message: "Server Error adding new Comment",
      });
    }
  },
];

const deleteComment = [
  async (
    req: Request<{ commentId: string; postId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { commentId, postId } = req.params;
    if (!commentId || !postId) return next(new AppError("No comment Id ", 400));
    const intCommentId = _.parseInt(commentId);
    const intPostId = _.parseInt(postId);
    const preOwnerCheck = await queries.getComment(intCommentId);
    if (!preOwnerCheck.ok)
      return next(new AppError("Could not delete the message", 400));
    // the comment has to belong to the post in the URL, or the client would
    // get another post's comment list back
    if (preOwnerCheck.comment?.postId !== intPostId)
      return next(new AppError("Comment not found on this post", 404));
    // the comment's author or an admin can delete it (guest comments: admin only)
    const isOwner =
      preOwnerCheck.comment?.authorId != null &&
      preOwnerCheck.comment.authorId === req.user?.id;
    const isAdmin = req.user?.role === "Admin";
    if (!isOwner && !isAdmin)
      return next(new AppError("Only an author can delete the message", 403));
    const response = await queries.deleteComment(intCommentId);
    if (!response.ok && response.error) return next(response.error);
    if (!response.ok)
      return res.status(404).json({ message: "comment not found" });
    return res.status(200).json({
      message: "comment successfully deleted",
      comments: (await queries.getPostComments(intPostId)).comments,
    });
  },
];

export { newCommentController, deleteComment };
