const express = require('express');
const { body, query } = require('express-validator');
const taskController = require('../controllers/taskController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { PRIORITY_VALUES } = require('../models/Task');

const router = express.Router();

const createTaskValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required.')
    .isLength({ max: 160 })
    .withMessage('Task title cannot exceed 160 characters.'),
  body('description')
    .optional({ values: 'undefined' })
    .isString()
    .withMessage('Description must be text.')
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters.'),
  body('priority')
    .optional({ values: 'undefined' })
    .isIn(PRIORITY_VALUES)
    .withMessage('Priority must be low, medium, or high.'),
  body('dueAt')
    .notEmpty()
    .withMessage('Due date and time are required.')
    .isISO8601()
    .withMessage('Due date and time must be a valid date/time.'),
];

const updateTaskValidation = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty.')
    .isLength({ max: 160 })
    .withMessage('Task title cannot exceed 160 characters.'),
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be text.')
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters.'),
  body('priority')
    .optional()
    .isIn(PRIORITY_VALUES)
    .withMessage('Priority must be low, medium, or high.'),
  body('dueAt')
    .optional()
    .isISO8601()
    .withMessage('Due date and time must be a valid date/time.'),
  body('completed')
    .optional()
    .isBoolean({ strict: true })
    .withMessage('Completed status must be a boolean.'),
];

const statusValidation = [
  body('completed')
    .exists({ checkNull: true })
    .withMessage('Completed status is required.')
    .isBoolean({ strict: true })
    .withMessage('Completed status must be a boolean.'),
];

const listQueryValidation = [
  query('status')
    .optional()
    .isIn(['all', 'pending', 'completed', 'overdue', 'upcoming'])
    .withMessage('Invalid status filter.'),
  query('priority')
    .optional()
    .isIn(['all', ...PRIORITY_VALUES])
    .withMessage('Invalid priority filter.'),
  query('sort')
    .optional()
    .isIn(['dueAt_asc', 'dueAt_desc', 'priority_desc', 'created_desc'])
    .withMessage('Invalid sort option.'),
];

router.use(requireAuth);

router.post('/', createTaskValidation, validateRequest, taskController.createTask);
router.get('/', listQueryValidation, validateRequest, taskController.getTasks);
router.get('/:id', taskController.getTaskById);
router.put('/:id', updateTaskValidation, validateRequest, taskController.updateTask);
router.patch('/:id', updateTaskValidation, validateRequest, taskController.updateTask);
router.patch('/:id/status', statusValidation, validateRequest, taskController.updateTaskStatus);
router.delete('/:id', taskController.deleteTask);

module.exports = router;
