import express, { Response } from 'express';
import Task, { ITask } from '../models/Task';
import checkAuth, { AuthRequest } from '../middleware/check-auth';

const router = express.Router();

router.use(checkAuth);

router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const tasks = await Task.find({ userId: req.userData?.userId });
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ message: 'Fetching tasks failed.' });
    }
});

router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
    const { title, description, priority, dueDate } = req.body;

    const createdTask = new Task({
        title,
        description,
        priority,
        dueDate,
        userId: req.userData?.userId,
    });

    try {
        await createdTask.save();
        res.status(201).json(createdTask);
    } catch (err) {
        res.status(500).json({ message: 'Creating task failed.' });
    }
});

router.patch('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
    const { title, description, priority, dueDate, completed } = req.body;
    const taskId = req.params.id;

    try {
        const task = await Task.findOne({ _id: taskId, userId: req.userData?.userId });
        if (!task) {
            res.status(404).json({ message: 'Task not found.' });
            return;
        }

        if (title) task.title = title;
        if (description !== undefined) task.description = description;
        if (priority) task.priority = priority;
        if (dueDate) task.dueDate = dueDate;
        if (completed !== undefined) task.completed = completed;

        await task.save();
        res.json(task);
    } catch (err) {
        res.status(500).json({ message: 'Updating task failed.' });
    }
});

router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
    const taskId = req.params.id;

    try {
        const task = await Task.findOneAndDelete({ _id: taskId, userId: req.userData?.userId });
        if (!task) {
            res.status(404).json({ message: 'Task not found.' });
            return;
        }
        res.json({ message: 'Task deleted.' });
    } catch (err) {
        res.status(500).json({ message: 'Deleting task failed.' });
    }
});

export default router;
