import { type Request, type Response, type NextFunction } from "express";
import _ from "lodash";
import { validationResult, matchedData, body, param } from "express-validator";
import adminQueries from "../models/adminQueries.js";
import { AppError } from "../ultility/error.js";
import { Role } from "../generated/prisma/enums.js";

interface UpdatePost {
  title?: string;
  content?: string;
  published?: boolean;
  authorNote?: string | null;
}

// optional short note shown on the home page. empty means no note
const authorNoteValidator = body("authorNote")
  .optional({ nullable: true })
  .isString()
  .withMessage("Author's note must be text")
  .trim()
  .isLength({ max: 200 })
  .withMessage("Author's note is too long (max 200 characters)");

const postIdValidator = [
  param("postId")
    .trim()
    .isNumeric()
    .withMessage("post id param is not numeric"),
];

const updatePostPayloadValidator = [
  body("title")
    .optional({ nullable: true })
    .isString()
    .withMessage("Title must be a text string"),
  body("content")
    .optional({ nullable: true })
    .isString()
    .withMessage("Content must be a text string"),
  body("published")
    .optional({ nullable: true })
    .isBoolean()
    .withMessage("Published state can either be true or false"),
  authorNoteValidator,
];

const newPostPayloadValidator = [
  body("title").notEmpty().withMessage("Title cannot be Empty"),
  body("content").notEmpty().withMessage("Content cannot be empty"),
  body("published")
    .notEmpty()
    .withMessage(
      "You need to specify if the post is draft or ready to be published",
    )
    .isBoolean()
    .withMessage("Published state can either be true or false"),
  authorNoteValidator,
];

// get's all posts from db
const getAdminPostsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const response = await adminQueries.getPostsForAdmin();
  if (!response.ok)
    return next(new AppError("Error fetching Posts form the database.", 500));

  return res.status(200).json({ posts: response.posts });
};

// get's one post
const getAdminPost = [
  ...postIdValidator,
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return next(new AppError(JSON.stringify(errors), 400));

    const { postId } = matchedData(req);
    console.log(postId);
    const intPostId = _.toInteger(postId);
    const response = await adminQueries.getPost(intPostId);
    if (!response.ok)
      return res.status(404).json({ message: "Post Not Found!" });
    return res.status(200).json({ message: "Post Found", post: response.post });
  },
];

const createPostController = [
  ...newPostPayloadValidator,
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return next(new AppError(JSON.stringify(errors), 400));

    const { title, content, published, authorNote } = matchedData(req);
    const { user } = req;
    const response = await adminQueries.createNewPost(
      title,
      content,
      published,
      user!.id,
      authorNote || null,
    );
    if (!response.ok)
      return next(new AppError("Unable to create a new Post", 500));
    return res.status(200).json({
      message: "Successfuly created a new Post",
      newPost: response.newPost,
    });
  },
];

const updatePost = [
  ...postIdValidator,
  ...updatePostPayloadValidator,
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return next(new AppError(JSON.stringify(errors), 400));
    const { postId, title, content, published, authorNote } =
      matchedData(req);

    const intPostId = _.parseInt(postId);
    const updatePayload: UpdatePost = {
      title: title,
      content: content,
      published: published,
      // an empty note clears it
      authorNote: authorNote === undefined ? undefined : authorNote || null,
    };
    const response = await adminQueries.updatePost(
      updatePayload,
      intPostId,
      req.user!.id,
    );
    if (!response.ok)
      return next(new AppError("Unable to update the post ", 500));

    return res.status(200).json({ message: "Successfully updated the post" });
  },
];

const deletePost = [
  ...postIdValidator,
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return next(new AppError(JSON.stringify(errors), 400));
    const { postId } = matchedData(req);
    const intPostId = parseInt(postId);
    const { user } = req;
    if (!user || !(user.role == Role.Admin))
      return next(
        new AppError("You sneaky, Only admins are allowed in here!", 401),
      );
    const response = await adminQueries.deletePost(intPostId, user.id);
    if (response.ok)
      return res.status(200).json({
        message: "Success: deleted the post",
        deletedPost: response.deletedPost,
      });
    return res.status(500).json({ message: "Failed to delete the post" });
  },
];

export {
  getAdminPost,
  createPostController,
  getAdminPostsController,
  updatePost,
  deletePost,
};
