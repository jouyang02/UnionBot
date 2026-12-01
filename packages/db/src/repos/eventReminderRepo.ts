import { and, eq, or, gt, lte, sql, inArray, isNull } from 'drizzle-orm';
import { db } from '../client.js';
import { events, event_reminders } from '../schema/index.js';

// Determines if an event on the event list expired. If event expired:
// * Remove from the event_reminders table
// * Flip the column for still_active to false
export const expireEndedEvents = () => 
    db.transaction(async (tx) => {
        const expiredIds = tx
            .select({ id: events.id })
            .from(events)
            .where(lte(events.end_time, new Date()));

        await tx
            .delete(event_reminders)
            .where(inArray(event_reminders.event_id, expiredIds));

        return tx
            .update(events)
            .set({ still_active: false })
            // .set({ still_active: sql`'deliberately broken'` })
            .where(and(eq(events.still_active, true), lte(events.end_time, new Date())));
    });

export const createUpcomingReminders = async () => {
    const upcoming = await db
        .select({ id: events.id })
        .from(events)
        .where(
            and(
                eq(events.still_active, true),
                gt(events.end_time, sql`now()`),
                lte(events.end_time, sql`now() + interval '7 days'`)
            )
        );
    if (upcoming.length === 0) return [];

    return db
        .insert(event_reminders)
        .values(upcoming.map(({ id }) => ({ event_id: id })))
        .onConflictDoNothing()
        .returning();
};

export const getDueReminders = () => 
    db.select({
        event_id: events.id,
        game_name: events.game_name,
        event_name: events.event_name,
        event_type: events.event_type,
        end_time: events.end_time,
    })
    .from(event_reminders)
    .innerJoin(events, eq(event_reminders.event_id, events.id))
    .where(
        and(
            eq(events.still_active, true),
            gt(events.end_time, new Date()),
            or(
                isNull(event_reminders.last_reminded_at),
                lte(event_reminders.last_reminded_at, sql`now() - interval '20 hours'`)
            )
        )
    );

export const markReminderSent = (eventsIds: string[]) =>
    db.update(event_reminders)
        .set({ last_reminded_at: new Date() })
        .where(inArray(event_reminders.event_id, eventsIds));
