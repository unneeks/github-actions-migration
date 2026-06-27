import * as vscode from 'vscode';
import { MigratorChatParticipant } from './chat/participant';
import { MigrationExplorerProvider } from './views/migrationExplorer';
import { MapperRunsExplorerProvider } from './views/mapperRunsExplorer';
import { MapperRunWebviewProvider } from './views/mapperRunWebview';

export function activate(context: vscode.ExtensionContext) {
    console.log('Codefresh to GH Actions Migrator is now active!');

    // Register Chat Participant
    const chatParticipant = new MigratorChatParticipant();
    chatParticipant.register(context);

    // Register Migration Explorer
    const rootPath = (vscode.workspace.workspaceFolders && (vscode.workspace.workspaceFolders.length > 0))
        ? vscode.workspace.workspaceFolders[0].uri.fsPath : undefined;
    
    const migrationExplorerProvider = new MigrationExplorerProvider(rootPath);
    vscode.window.registerTreeDataProvider('migrationExplorer', migrationExplorerProvider);

    const mapperRunsExplorerProvider = new MapperRunsExplorerProvider(rootPath);
    vscode.window.registerTreeDataProvider('mapperRunsExplorer', mapperRunsExplorerProvider);

    // Register Commands
    context.subscriptions.push(
        vscode.commands.registerCommand('migrator.analyzePipeline', (uri: vscode.Uri) => {
            vscode.window.showInformationMessage(`Analyzing pipeline: ${uri.fsPath}`);
            // Logic to open webview/report
        }),
        vscode.commands.registerCommand('migrator.openSettings', () => {
            vscode.window.showInformationMessage('Opening Migrator settings...');
        }),
        vscode.commands.registerCommand('migrator.refreshExplorer', () => {
            migrationExplorerProvider.refresh();
            mapperRunsExplorerProvider.refresh();
        }),
        vscode.commands.registerCommand('migrator.openMapperRun', (mapFilePath: string) => {
            MapperRunWebviewProvider.render(context.extensionUri, mapFilePath);
        })
    );
}

export function deactivate() {}
