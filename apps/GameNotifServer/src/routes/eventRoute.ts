import { Router } from 'express';
import { getActiveEvents, createEvent, handleGetDueReminders, handleMarkReminderSent } from '../controllers/eventController.js';
import { authenticateService } from '../middleware/authenticate.js';

const router: Router = Router();
router.get('/active', authenticateService, getActiveEvents);
router.post('/create', authenticateService, createEvent);

router.get('/reminders/due', authenticateService, handleGetDueReminders);
router.post('/reminders/mark', authenticateService, handleMarkReminderSent);

export default router;