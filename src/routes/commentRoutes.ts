import express from 'express';
import { prisma } from '../index';
import { validate } from '../middleware/validate';
import { createCommentSchema, updateCommentSchema } from '../schemas/commentSchema';

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Comment:
 *       type: object
 *       required:
 *         - content
 *         - postId
 *         - authorId
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the comment
 *         content:
 *           type: string
 *           description: The comment content
 *         postId:
 *           type: integer
 *           description: The id of the post this comment belongs to
 *         authorId:
 *           type: integer
 *           description: The id of the user who created the comment
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date the comment was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: The date the comment was last updated
 */

/**
 * @swagger
 * /api/comments:
 *   get:
 *     summary: Returns all comments
 *     tags: [Comments]
 *     responses:
 *       200:
 *         description: The list of comments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Comment'
 */
router.get('/', async (req, res) => {
  try {
    const comments = await prisma.comment.findMany({
      include: {
        author: true,
        post: true
      }
    });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

/**
 * @swagger
 * /api/comments/{id}:
 *   get:
 *     summary: Get a comment by id
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The comment id
 *     responses:
 *       200:
 *         description: The comment description by id
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Comment'
 *       404:
 *         description: The comment was not found
 */
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    const comment = await prisma.comment.findUnique({
      where: { id },
      include: {
        author: true,
        post: {
          include: {
            author: true
          }
        }
      }
    });
    
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    res.json(comment);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch comment' });
  }
});

/**
 * @swagger
 * /api/comments:
 *   post:
 *     summary: Create a new comment
 *     tags: [Comments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *               - postId
 *               - authorId
 *             properties:
 *               content:
 *                 type: string
 *               postId:
 *                 type: integer
 *               authorId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: The comment was successfully created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Comment'
 *       400:
 *         description: Invalid input
 */
router.post('/', validate(createCommentSchema), async (req, res) => {
  try {
    const comment = await prisma.comment.create({
      data: req.body
    });
    res.status(201).json(comment);
  } catch (error) {
    if (error.code === 'P2003') {
      return res.status(400).json({ error: 'Post or author not found' });
    }
    res.status(500).json({ error: 'Failed to create comment' });
  }
});

/**
 * @swagger
 * /api/comments/{id}:
 *   put:
 *     summary: Update a comment
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The comment id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               content:
 *                 type: string
 *     responses:
 *       200:
 *         description: The comment was updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Comment'
 *       404:
 *         description: The comment was not found
 *       400:
 *         description: Invalid input
 */
router.put('/:id', validate(updateCommentSchema), async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    const comment = await prisma.comment.update({
      where: { id },
      data: req.body
    });
    res.json(comment);
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Comment not found' });
    }
    res.status(500).json({ error: 'Failed to update comment' });
  }
});

/**
 * @swagger
 * /api/comments/{id}:
 *   delete:
 *     summary: Delete a comment
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: The comment id
 *     responses:
 *       200:
 *         description: The comment was deleted
 *       404:
 *         description: The comment was not found
 */
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    await prisma.comment.delete({
      where: { id }
    });
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Comment not found' });
    }
    res.status(500).json({ error: 'Failed to delete comment' });
  }
});

export default router;