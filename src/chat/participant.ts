import * as vscode from 'vscode';
import { MappingEngine } from '../mapping/engine';

export class MigratorChatParticipant {
    private engine = new MappingEngine();

    public register(context: vscode.ExtensionContext) {
        const handler: vscode.ChatRequestHandler = async (request: vscode.ChatRequest, _chatContext: vscode.ChatContext, stream: vscode.ChatResponseStream, _token: vscode.CancellationToken) => {
            if (request.command === 'audit') {
                await this.handleAudit(stream, _token);
            } else if (request.command === 'plan') {
                await this.handlePlan(stream, _token);
            } else if (request.command === 'generate') {
                await this.handleGenerate(stream, _token);
            } else {
                stream.markdown('I am the Codefresh to GitHub Actions Migrator. Try `/audit` to start.');
            }
        };

        const participant = vscode.chat.createChatParticipant('migrator', handler);
        participant.iconPath = vscode.Uri.joinPath(context.extensionUri, 'media', 'rocket.png');
    }

    private async handleAudit(stream: vscode.ChatResponseStream, _token: vscode.CancellationToken) {
        stream.progress('Scanning for Codefresh pipelines...');
        const files = await vscode.workspace.findFiles('**/*.{yml,yaml}');
        const codefreshFiles = [];

        for (const file of files) {
            const content = await vscode.workspace.fs.readFile(file);
            const text = Buffer.from(content).toString('utf-8');
            if (text.includes('version:') && text.includes('steps:')) {
                codefreshFiles.push(file);
            }
        }

        if (codefreshFiles.length === 0) {
            stream.markdown('No Codefresh pipelines found in the workspace.');
            return;
        }

        stream.markdown(`Found ${codefreshFiles.length} potential Codefresh pipelines:\n`);
        codefreshFiles.forEach(f => stream.markdown(`- ${vscode.workspace.asRelativePath(f)}\n`));
        stream.button({ title: 'Plan Migration', command: 'migrator.plan' });
    }

    private async handlePlan(stream: vscode.ChatResponseStream, _token: vscode.CancellationToken) {
        stream.markdown(`Planning migration using ${this.engine.constructor.name}...`);
    }

    private async handleGenerate(stream: vscode.ChatResponseStream, _token: vscode.CancellationToken) {
        stream.markdown('Generating GitHub Actions workflows...');
    }
}
