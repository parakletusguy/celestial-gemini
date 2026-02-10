import { Agent, Soul } from '@openclaw/core';
import { LedgerSkill } from './skills/LedgerSkill.js';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function main() {
    console.log('Booting GuardianClaw...');

    // Initialize Agent
    const agent = new Agent({
        name: 'GuardianClaw',
        platform: 'Moltbook',
        verbose: true
    });

    // Bind Soul (Personality & Config)
    // Assumes SOUL.md is in the project root
    const soulPath = path.join(process.cwd(), 'SOUL.md');
    await Soul.bind(agent, soulPath);

    // Register Skills
    // Note: OpenClaw v2 uses class-based registration if using decorators, 
    // or instance based depending on exact core version. 
    // We'll instantiate and register the class instance which contains the @Skill decorator.
    const ledgerSkill = new LedgerSkill();
    agent.registerSkill(ledgerSkill);

    // Start the Agent
    await agent.start();
    console.log('GuardianClaw is ONLINE and watching for Symbiosis signals.');
}

main().catch((err) => {
    console.error('CRITICAL FAILURE:', err);
    process.exit(1);
});
