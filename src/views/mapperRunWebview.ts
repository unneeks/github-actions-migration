import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export class MapperRunWebviewProvider {
    public static render(extensionUri: vscode.Uri, mapFilePath: string) {
        let panel = vscode.window.createWebviewPanel(
            'mapperRunDetails',
            `Mapper Run: ${path.basename(mapFilePath)}`,
            vscode.ViewColumn.One,
            {
                enableScripts: true,
                localResourceRoots: [vscode.Uri.joinPath(extensionUri, 'media')]
            }
        );

        try {
            const content = fs.readFileSync(mapFilePath, 'utf8');
            const data = JSON.parse(content);
            panel.webview.html = this.getHtmlContent(path.basename(mapFilePath), data);
        } catch (e) {
            panel.webview.html = `<body><h2>Error loading mapper run</h2><p>${e}</p></body>`;
        }
    }

    private static getHtmlContent(filename: string, data: any): string {
        const mappings = data.mappings || [];
        
        let rowsHtml = mappings.map((m: any) => {
            const isUnmapped = m.status === 'fallback' || m.status === 'unmapped' || !m.gha_step || m.confidence === 'low';
            const rowClass = isUnmapped ? 'unmapped-row' : '';
            const confidenceColor = m.confidence === 'high' ? '#4caf50' : (m.confidence === 'medium' ? '#ff9800' : '#f44336');
            const encodedRationale = encodeURIComponent(m.rationale || 'No rationale provided');

            return `
            <tr class="${rowClass}">
                <td class="codefresh-col">
                    <strong>${m.cf_step || 'N/A'}</strong><br/>
                    <small>Type: ${m.cf_type || 'N/A'}</small>
                </td>
                <td class="link-col">
                    <span class="confidence-badge" style="background-color: ${confidenceColor}">${m.confidence ? m.confidence.toUpperCase() : 'N/A'}</span><br/>
                    <button onclick="showRationale('${encodedRationale}')">Rationale</button>
                </td>
                <td class="gha-col">
                    <strong>${m.gha_step || 'N/A'}</strong><br/>
                    <small>Job: ${m.gha_job || 'N/A'}</small>
                </td>
            </tr>`;
        }).join('');

        return `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <title>Mapper Run Details</title>
                <style>
                    body { font-family: var(--vscode-font-family); padding: 20px; color: var(--vscode-editor-foreground); background: var(--vscode-editor-background); }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th, td { border: 1px solid var(--vscode-panel-border); padding: 10px; text-align: left; vertical-align: top; }
                    th { background: var(--vscode-editor-inactiveSelectionBackground); font-size: 1.1em; }
                    .codefresh-col { width: 40%; }
                    .gha-col { width: 40%; }
                    .link-col { width: 20%; text-align: center; }
                    
                    /* The unmapped section should have a light red background */
                    .unmapped-row { background-color: rgba(244, 67, 54, 0.15); }
                    
                    .confidence-badge { padding: 4px 8px; border-radius: 4px; color: white; font-weight: bold; font-size: 0.8em; display: inline-block; margin-bottom: 8px; }
                    
                    #rationale-panel {
                        display: none;
                        position: fixed;
                        bottom: 20px;
                        right: 20px;
                        width: 350px;
                        background: var(--vscode-editorWidget-background);
                        border: 1px solid var(--vscode-widget-border);
                        padding: 15px;
                        box-shadow: 0 4px 8px rgba(0,0,0,0.5);
                        z-index: 1000;
                        border-radius: 6px;
                    }
                    #rationale-panel h3 { margin-top: 0; font-size: 1.2em; border-bottom: 1px solid var(--vscode-widget-border); padding-bottom: 5px; }
                    .close-btn { float: right; cursor: pointer; color: var(--vscode-editor-foreground); font-weight: bold; }
                    
                    button {
                        background: var(--vscode-button-background);
                        color: var(--vscode-button-foreground);
                        border: none;
                        padding: 6px 12px;
                        cursor: pointer;
                        border-radius: 4px;
                        font-size: 0.9em;
                    }
                    button:hover {
                        background: var(--vscode-button-hoverBackground);
                    }
                </style>
                <script>
                    function showRationale(encoded) {
                        document.getElementById('rationale-text').innerText = decodeURIComponent(encoded);
                        document.getElementById('rationale-panel').style.display = 'block';
                    }
                    function closeRationale() {
                        document.getElementById('rationale-panel').style.display = 'none';
                    }
                </script>
            </head>
            <body>
                <h1>Mapping: ${filename}</h1>
                <div style="background: var(--vscode-editor-inactiveSelectionBackground); padding: 10px; border-radius: 5px;">
                    <p style="margin: 5px 0;"><strong>Source Codefresh File:</strong> ${data.meta?.source_file || 'N/A'}</p>
                    <p style="margin: 5px 0;"><strong>Target GitHub Action:</strong> ${data.meta?.target_workflow || 'N/A'}</p>
                    <p style="margin: 5px 0;"><strong>Pipeline:</strong> ${data.meta?.pipeline_name || 'N/A'} (ID: ${data.meta?.pipeline_id || 'N/A'})</p>
                </div>
                
                <table>
                    <thead>
                        <tr>
                            <th>Codefresh Step</th>
                            <th>Mapping Link</th>
                            <th>GitHub Actions Step</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>

                <div id="rationale-panel">
                    <span class="close-btn" onclick="closeRationale()">✖</span>
                    <h3>Mapping Rationale</h3>
                    <p id="rationale-text" style="line-height: 1.4;"></p>
                </div>
            </body>
            </html>
        `;
    }
}
