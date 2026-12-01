import { Cron } from 'croner';
import { Client, EmbedBuilder, TextChannel } from 'discord.js';
import { serverClient } from '../http/serverClient.js';

type DueReminder = {
    event_id: string;
    game_name: string;
    event_name: string;
    event_type: string;
    end_time: string;
};

export const startReminderDispatchJob = (client: Client) => 
    new Cron(
        '10 0 * * *',
        // '*/20 * * * * *',
        { name: 'reminder-dispatch', protect: true, unref: true, timezone: 'UTC' },
        async () => {
            try {
                const { data: due } = await serverClient.get<DueReminder[]>('/api/events/reminders/due');
                if (due.length === 0) {
                    return;
                }
                const channel = (await client.channels.fetch(process.env.REMINDER_CHANNEL_ID!)) as TextChannel;

                const lines = due.map((event, index) => {
                    const unix = Math.floor(new Date(event.end_time).getTime() / 1000);
                    return `**${index + 1}. ${event.game_name}** - ${event.event_name} (${event.event_type}) \nEnds <t:${unix}:R>`;
                });

                const embed = new EmbedBuilder()
                    .setTitle('Ending Soon')
                    .setDescription(lines.join(`\n${'━'.repeat(20)}\n`))
                    .setColor(0xffa500);

                await channel.send({ embeds:[embed] });

                await serverClient.post('/api/events/reminders/mark', {
                    eventIds: due.map((event) => event.event_id),
                });
                console.log(`[Reminder-Dispatch] sent ${due.length} reminder(s)`);
            } catch (err) {
                console.error(`[Reminder-Disptach] failed:`, err);
            }
        }
    );

// For Development
// const lastRun: Record<string, number> = {};

// const jobLog = (name: string, msg: string) => {
//     const now = Date.now();
//     const prev = lastRun[name];
//     const gap = prev ? `+${((now - prev) / 1000).toFixed(1)}s` : 'first';
//     lastRun[name] = now;
//     console.log(`[${new Date(now).toISOString()}] [${name}] ${gap.padStart(7)} ${msg}`);
// };

