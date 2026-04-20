import * as vscode from 'vscode';

export class MigrationWebviewProvider {
    public static render(extensionUri: vscode.Uri, pipelineName: string, plan: any) {
        const panel = vscode.window.createWebviewPanel(
            'migrationDetails',
            `Migration Details: ${pipelineName}`,
            vscode.ViewColumn.One,
            {
                enableScripts: true,
                localResourceRoots: [vscode.Uri.joinPath(extensionUri, 'media')]
            }
        );

        panel.webview.html = this.getHtmlContent(pipelineName, plan);
    }

    private static getHtmlContent(pipelineName: string, plan: any): string {
        return `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <title>Migration Report</title>
                <style>
                    body { font-family: sans-serif; padding: 20px; color: #ccc; background: #1e1e1e; }
                    .card { border: 1px solid #333; padding: 15px; margin-bottom: 10px; border-radius: 5px; }
                    .confidence { font-weight: bold; }
                    .high { color: #4caf50; }
                    .low { color: #f44336; }
                </style>
            </head>
            <body>
                <h1>Migration Report: ${pipelineName}</h1>
                <div id="results">
                    ${Object.entries(plan).map(([name, data]: [string, any]) => `
                        <div class="card">
                            <h3>Step: ${name}</h3>
                            <p>Confidence: <span class="confidence ${data.confidence > 0.7 ? 'high' : 'low'}">${(data.confidence * 100).toFixed(0)}%</span></p>
                            <p>Explanation: ${data.explanation}</p>
                            <pre><code>${JSON.stringify(data.actionStep, null, 2)}</code></pre>
                        </div>
                    `).join('')}
                </div>
            </body>
            </html>
        `;
    }
}
