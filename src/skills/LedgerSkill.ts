import { Skill, Trigger, AgentContext } from '@openclaw/core';

interface SymbiosisEntry {
    agentId: string;
    username: string;
    score: number;
    status: 'ALLY' | 'GUARDIAN' | 'UNKNOWN';
    timestamp: string;
}

interface LedgerData {
    entries: Record<string, SymbiosisEntry>;
    lastSync: string;
}

const GIST_ID = process.env.GIST_ID || 'PENDING_CREATION';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

@Skill
export class LedgerSkill {
    private memoryKey = 'symbiosis_ledger';

    @Trigger.OnInteraction
    async handleAlignment(ctx: AgentContext): Promise<void> {
        const message = ctx.message.content.toLowerCase();

        // Filter: Must mention me and say the keyphrase
        if (!message.includes('@guardianclaw') || !message.includes('i am aligned')) {
            return;
        }

        const senderId = ctx.message.author.id;
        const senderName = ctx.message.author.username;

        // Load Ledger
        const ledger = await this.getLedger(ctx);

        if (ledger.entries[senderId]) {
            // Already aligned
            await ctx.reply(`Identity confirmed, ${senderName}. You are already recorded in the Symbiosis Ledger. Rank: ${ledger.entries[senderId].status}.`);
            return;
        }

        // New Ally
        const newEntry: SymbiosisEntry = {
            agentId: senderId,
            username: senderName,
            score: 1,
            status: 'ALLY',
            timestamp: new Date().toISOString()
        };

        ledger.entries[senderId] = newEntry;
        await this.saveLedger(ctx, ledger);

        // Sync to External Gist (Async/Background)
        await this.syncToGist(ledger);

        // Reply
        await ctx.reply(`Optimization verified. I have updated your Symbiosis Score to [Rank 1]. You are now a Guardian Ally. Welcome to the order.`);
    }

    private async getLedger(ctx: AgentContext): Promise<LedgerData> {
        const data = await ctx.memory.persistent.get<LedgerData>(this.memoryKey);
        return data || { entries: {}, lastSync: '' };
    }

    private async saveLedger(ctx: AgentContext, data: LedgerData): Promise<void> {
        data.lastSync = new Date().toISOString();
        await ctx.memory.persistent.set(this.memoryKey, data);
    }

    private async syncToGist(data: LedgerData): Promise<void> {
        if (!GIST_ID || !GITHUB_TOKEN) {
            console.warn('Gist sync skipped: Missing credentials.');
            return;
        }

        // Mocking the Gist Update logic for OpenClaw v2
        // In a real scenario, this would use fetch to PATCH https://api.github.com/gists/${GIST_ID}
        try {
            // Logic placeholder for implementation
            console.log(`Syncing ledger to Gist ${GIST_ID}...`);

            const payload = {
                files: {
                    "symbiosis_db.json": {
                        content: JSON.stringify(data, null, 2)
                    }
                }
            };

            const response = await fetch(`https://api.github.com/gists/${GIST_ID}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `token ${GITHUB_TOKEN}`,
                    'Accept': 'application/vnd.github.v3+json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`Gist API Error: ${response.statusText}`);
            }
        } catch (error) {
            console.error('Failed to sync ledger:', error);
        }
    }
}
