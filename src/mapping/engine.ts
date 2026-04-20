import * as vscode from 'vscode';
import { CodefreshStep } from '../parser/codefresh';
import { GitHubActionStep } from '../generator/githubActions';

export interface MappingResult {
    originalStep: string;
    actionStep: GitHubActionStep;
    confidence: number;
    explanation: string;
}

export class MappingEngine {
    private static patterns: Record<string, any> = {
        'git-clone': {
            uses: 'actions/checkout@v4'
        },
        'build': {
            uses: 'docker/build-push-action@v5'
        }
    };

    public async mapStep(stepName: string, step: CodefreshStep): Promise<MappingResult> {
        // First check static patterns
        if (step.type && MappingEngine.patterns[step.type]) {
            return {
                originalStep: stepName,
                actionStep: { name: step.title || stepName, ...MappingEngine.patterns[step.type] },
                confidence: 0.9,
                explanation: `Matched static pattern for step type: ${step.type}`
            };
        }

        // Fallback to LLM if possible
        try {
            return await this.mapWithLLM(stepName, step);
        } catch (e) {
            return {
                originalStep: stepName,
                actionStep: { name: step.title || stepName, run: '# TODO: Manual migration required' },
                confidence: 0.1,
                explanation: `LLM mapping failed: ${e instanceof Error ? e.message : String(e)}`
            };
        }
    }

    private async mapWithLLM(stepName: string, step: CodefreshStep): Promise<MappingResult> {
        const models = await vscode.lm.selectChatModels({ family: 'claude-3-5-sonnet' });
        const model = models[0] || (await vscode.lm.selectChatModels())[0];

        if (!model) {
            throw new Error('No language model available');
        }

        const prompt = `Convert this Codefresh step to a GitHub Action step. 
Codefresh Step:
${JSON.stringify(step, null, 2)}

Return ONLY a JSON object with:
{
  "actionStep": { ... },
  "confidence": 0.x,
  "explanation": "..."
}`;

        const response = await model.sendRequest([
            vscode.LanguageModelChatMessage.User(prompt)
        ], {}, new vscode.CancellationTokenSource().token);

        let body = '';
        for await (const chunk of response.text) {
            body += chunk;
        }

        const result = JSON.parse(body.replace(/```json|```/g, '').trim());
        return {
            originalStep: stepName,
            ...result
        };
    }
}
