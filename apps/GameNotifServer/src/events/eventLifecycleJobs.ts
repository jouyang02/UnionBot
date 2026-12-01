import { Cron } from 'croner';
import { expireEndedEvents, createUpcomingReminders } from '@gameInfoHub/db';

/**
* Hourly Sweep: delete stale remainder event + flip expired events boolean atomically
* 
*/
export const startEventExpiryJob = () => 
    new Cron(
        `0 * * * *`,
        // `*/20 * * * * *`,
        { name: 'event-expiry', protect: true, unref: true, timezone: 'UTC' },
        async () => {
            try{
                await expireEndedEvents();
                console.log(`[Event-LifeCycle]: Hourly Sweep Complete \n`);
                // jobLog('event-expiry', 'sweep complete');
            }catch (err) {
                console.error(`[Event-LifeCycle]: Sweep Failed`, err);
                // jobLog('event-expiry', `FAILED: ${err}`);
            }
        }
    );

/**
 * Daily Sweep at 00:00 UTC
 * Enrolling events to the 7-day remaining window
 * Idempotent via onConflictDoNothing
 */
export const startReminderEnrollmentJob = () =>
    new Cron(
        `0 0 * * *`,
        // `*/30 * * * * *`,
        { name: 'create-reminder', protect: true, unref: true, timezone: 'UTC' },
        async () => {
            try{
                const enrolled = await createUpcomingReminders();
                console.log(`[Create-Remainder] Enrolled ${enrolled.length} event(s) \n`);
                // jobLog('remainder-enrollment', `enrolled ${enrolled.length} event(s)`)
            }catch (err) {
                console.error(`[Create-Reminder] Sweep Failed:`, err);
                // jobLog('reminder-enrollment', `FAILED: ${err}`);
            }
        }
    );

// For Development

//  const lastRun: Record<string, number> = {};
//  const jobLog = (name: string, msg: string) => {
//     const now = Date.now();
//     const prev = lastRun[name];
//     const gap = prev ? `+${((now - prev) / 1000).toFixed(1)}s` : 'first';
//     lastRun[name] = now;
//     console.log(`[${new Date(now).toISOString()}] [${name}] ${gap.padStart(7)} ${msg}`);
// };