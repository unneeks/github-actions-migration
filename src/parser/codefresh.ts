import * as yaml from 'js-yaml';

export interface CodefreshStep {
    title?: string;
    type?: string;
    image?: string;
    commands?: string[];
    arguments?: Record<string, any>;
    composition?: any;
    [key: string]: any;
}

export interface CodefreshPipeline {
    version: string;
    steps: Record<string, CodefreshStep>;
}

export class CodefreshParser {
    public static parse(content: string): CodefreshPipeline {
        try {
            const parsed = yaml.load(content) as any;
            if (!parsed || !parsed.steps) {
                throw new Error('Invalid Codefresh YAML: missing steps');
            }
            return {
                version: parsed.version || '1.0',
                steps: parsed.steps
            };
        } catch (e: any) {
            throw new Error(`Failed to parse Codefresh YAML: ${e.message}`);
        }
    }

    public static getStepNames(pipeline: CodefreshPipeline): string[] {
        return Object.keys(pipeline.steps);
    }
}
