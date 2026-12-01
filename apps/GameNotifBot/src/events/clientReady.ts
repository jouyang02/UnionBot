import { Client, Events } from 'discord.js';
import { Event } from '../interfaces/Event.js';
import { startReminderDispatchJob } from '../jobs/reminderDispatchJob.js';

const ready: Event = {
    name: Events.ClientReady,
    once: true,
    execute(client: Client): void {
        console.log(`Ready! Logged in as ${client.user?.tag}. Bot is online!`);

        if (process.env.RUN_REMINDER_JOB !== 'false') {
            startReminderDispatchJob(client);
            console.log(`[Reminder-Dispatch] job scheduled`);
        }
    }
};

export default ready;

// For Development

// interface Event {
//     name: string;
//     once: boolean;
//     execute: (client: Client) => void;
// }