/**
 * ╔════════════════════════════════════════════════════════════════════════════╗
 * ║                    TaskFlow API - Task Controller                          ║
 * ║                         Business Logic Layer                               ║
 * ╚════════════════════════════════════════════════════════════════════════════╝
 */

// In-memory data store (temporary - will be replaced with database)
let tasks = [
    {
        id: 1,
        text: 'Learn Node.js',
        completed: false,
        createdAt: new Date('2024-01-01').toISOString(),
        updatedAt: new Date('2024-01-01').toISOString()
    },
    {
        id: 2,
        text: 'Build Express API',
        completed: false,
        createdAt: new Date('2024-01-02').toISOString(),
        updatedAt: new Date('2024-01-02').toISOString()
    },
    {
        id: 3,
        text: 'Deploy to Production',
        completed: false,
        createdAt: new Date('2024-01-03').toISOString(),
        updatedAt: new Date('2024-01-03').toISOString()
    }
];

let currentId = 4;

// ═════════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═════════════════════════════════════════════════════════════════════════════

const findTaskById = (id) => tasks.findIndex(task => task.id === parseInt(id));

const validateTaskText = (text) => {
    if (!text || typeof text !== 'string') {
        return { valid: false, error: 'Task text must be a string' };
    }
    if (text.trim().length === 0) {
        return { valid: false, error: 'Task text cannot be empty' };
    }
    if (text.length > 255) {
        return { valid: false, error: 'Task text cannot exceed 255 characters' };
    }
    return { valid: true };
};

// ═════════════════════════════════════════════════════════════════════════════
// GET ALL TASKS
// ═════════════════════════════════════════════════════════════════════════════

export const getTasks = (req, res) => {
    try {
        const { completed, sort } = req.query;

        let filteredTasks = [...tasks];

        if (completed !== undefined) {
            const isCompleted = completed === 'true';
            filteredTasks = filteredTasks.filter(task => task.completed === isCompleted);
        }

        if (sort === 'newest') {
            filteredTasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } else if (sort === 'oldest') {
            filteredTasks.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        }

        res.status(200).json({
            success: true,
            count: filteredTasks.length,
            data: filteredTasks
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to fetch tasks',
            message: error.message
        });
    }
};

// ═════════════════════════════════════════════════════════════════════════════
// GET SINGLE TASK
// ═════════════════════════════════════════════════════════════════════════════

export const getTaskById = (req, res) => {
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid task ID',
                message: 'Task ID must be a number'
            });
        }

        const taskIndex = findTaskById(id);

        if (taskIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Task not found',
                message: `No task found with ID: ${id}`
            });
        }

        res.status(200).json({
            success: true,
            data: tasks[taskIndex]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to fetch task',
            message: error.message
        });
    }
};

// ═════════════════════════════════════════════════════════════════════════════
// CREATE NEW TASK
// ═════════════════════════════════════════════════════════════════════════════

export const createTask = (req, res) => {
    try {
        const { text, completed } = req.body;

        const validation = validateTaskText(text);
        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                error: 'Validation failed',
                message: validation.error
            });
        }

        const newTask = {
            id: currentId++,
            text: text.trim(),
            completed: completed || false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        tasks.push(newTask);

        console.log(`✅ Task created: ID ${newTask.id}`);

        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: newTask
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to create task',
            message: error.message
        });
    }
};

// ═════════════════════════════════════════════════════════════════════════════
// UPDATE TASK
// ═════════════════════════════════════════════════════════════════════════════

export const updateTask = (req, res) => {
    try {
        const { id } = req.params;
        const { text, completed } = req.body;

        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid task ID',
                message: 'Task ID must be a number'
            });
        }

        const taskIndex = findTaskById(id);
        if (taskIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Task not found',
                message: `No task found with ID: ${id}`
            });
        }

        if (text !== undefined) {
            const validation = validateTaskText(text);
            if (!validation.valid) {
                return res.status(400).json({
                    success: false,
                    error: 'Validation failed',
                    message: validation.error
                });
            }
        }

        const updatedTask = {
            ...tasks[taskIndex],
            text: text !== undefined ? text.trim() : tasks[taskIndex].text,
            completed: completed !== undefined ? completed : tasks[taskIndex].completed,
            updatedAt: new Date().toISOString()
        };

        tasks[taskIndex] = updatedTask;

        console.log(`✏️ Task updated: ID ${id}`);

        res.status(200).json({
            success: true,
            message: 'Task updated successfully',
            data: updatedTask
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to update task',
            message: error.message
        });
    }
};

// ═════════════════════════════════════════════════════════════════════════════
// DELETE TASK
// ═════════════════════════════════════════════════════════════════════════════

export const deleteTask = (req, res) => {
    try {
        const { id } = req.params;

        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid task ID',
                message: 'Task ID must be a number'
            });
        }

        const taskIndex = findTaskById(id);
        if (taskIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Task not found',
                message: `No task found with ID: ${id}`
            });
        }

        tasks.splice(taskIndex, 1);

        console.log(`🗑️ Task deleted: ID ${id}`);

        // Return 204 No Content (PDF requirement)
        res.status(204).end();
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to delete task',
            message: error.message
        });
    }
};

// ═════════════════════════════════════════════════════════════════════════════
// DELETE ALL TASKS
// ═════════════════════════════════════════════════════════════════════════════

export const deleteAllTasks = (req, res) => {
    try {
        const count = tasks.length;
        tasks = [];
        currentId = 1;

        console.log(`🗑️ All tasks deleted: ${count} tasks removed`);

        res.status(200).json({
            success: true,
            message: `All ${count} tasks deleted successfully`,
            deletedCount: count
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to delete all tasks',
            message: error.message
        });
    }
};

// ═════════════════════════════════════════════════════════════════════════════
// GET TASK STATISTICS
// ═════════════════════════════════════════════════════════════════════════════

export const getTaskStats = (req, res) => {
    try {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;
        const active = total - completed;
        const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

        res.status(200).json({
            success: true,
            data: {
                total,
                completed,
                active,
                completionRate: `${completionRate}%`
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to fetch statistics',
            message: error.message
        });
    }
};