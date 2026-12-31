import { z } from 'zod';

export const createTaskSchema = z.object({
  projectId: z.number().int().positive(),
  title: z.string().trim().min(1, 'Task title is required').max(140),
  description: z.string().trim().max(2000).optional().default(''),
  status: z.enum(['todo', 'in_progress', 'done']).optional().default('todo'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional().default('medium'),
  dueDate: z.string().trim().nullable().optional().default(null),
  assigneeId: z.number().int().positive().nullable().optional().default(null),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(140).optional(),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  dueDate: z.string().trim().nullable().optional(),
  assigneeId: z.number().int().positive().nullable().optional(),
  position: z.number().int().min(0).optional(),
});

export const createCommentSchema = z.object({
  body: z.string().trim().min(1, 'Comment cannot be empty').max(1000),
});
