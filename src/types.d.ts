declare module '@openclaw/core' {
    export interface AgentConfig {
        name: string;
        platform: string;
        verbose?: boolean;
    }

    export interface Message {
        content: string;
        author: {
            id: string;
            username: string;
        };
    }

    export interface AgentContext {
        message: Message;
        reply(text: string): Promise<void>;
        memory: {
            persistent: {
                get<T>(key: string): Promise<T | null>;
                set<T>(key: string, value: T): Promise<void>;
            }
        };
    }

    export class Agent {
        constructor(config: AgentConfig);
        registerSkill(skill: any): void;
        start(): Promise<void>;
    }

    export class Soul {
        static bind(agent: Agent, path: string): Promise<void>;
    }

    // Decorators
    export function Skill(constructor: Function): void;
    export const Trigger: {
        OnInteraction: (target: any, propertyKey: string, descriptor: PropertyDescriptor) => void;
    };
}
