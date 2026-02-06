/**
 * ╔════════════════════════════════════════════════════════════════════════════╗
 * ║                    TaskFlow API - Task Routes                              ║
 * ║                         API Endpoint Definitions                           ║
 * ╚════════════════════════════════════════════════════════════════════════════╝
 */

import { Router } from 'express';
import {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    deleteAllTasks,
    getTaskStats
} from '../controllers/taskController.js';

const router = Router();

/**
 * @route   GET /api/v1/tasks
 * @desc    Get all tasks (with filtering and sorting)
 * @query   completed=true|false, sort=newest|oldest|alphabetical
 * @access  Public
 */
router.get('/', getTasks);

/**
 * @route   POST /api/v1/tasks
 * @desc    Create a new task
 * @body    { text: string, completed?: boolean }
 * @access  Public
 */
router.post('/', createTask);

/**
 * @route   GET /api/v1/tasks/stats
 * @desc    Get task statistics
 * @access  Public
 */
router.get('/stats', getTaskStats);

/**
 * @route   DELETE /api/v1/tasks/all
 * @desc    Delete all tasks
 * @access  Public
 */
router.delete('/all', deleteAllTasks);

/**
 * @route   GET /api/v1/tasks/:id
 * @desc    Get a single task by ID
 * @params  id - Task ID (number)
 * @access  Public
 */
router.get('/:id', getTaskById);

/**
 * @route   PUT /api/v1/tasks/:id
 * @desc    Update a task
 * @params  id - Task ID (number)
 * @body    { text?: string, completed?: boolean }
 * @access  Public
 */
router.put('/:id', updateTask);

/**
 * @route   DELETE /api/v1/tasks/:id
 * @desc    Delete a task
 * @params  id - Task ID (number)
 * @access  Public
 */
router.delete('/:id', deleteTask);

export default router;