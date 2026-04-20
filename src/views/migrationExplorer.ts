import * as vscode from 'vscode';
import * as path from 'path';

export class MigrationExplorerProvider implements vscode.TreeDataProvider<MigrationItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<MigrationItem | undefined | void> = new vscode.EventEmitter<MigrationItem | undefined | void>();
    readonly onDidChangeTreeData: vscode.Event<MigrationItem | undefined | void> = this._onDidChangeTreeData.event;

    constructor(private workspaceRoot: string | undefined) {}

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: MigrationItem): vscode.TreeItem {
        return element;
    }

    async getChildren(element?: MigrationItem): Promise<MigrationItem[]> {
        if (!this.workspaceRoot) {
            return [];
        }

        if (element) {
            return [];
        } else {
            const files = await vscode.workspace.findFiles('**/*.{yml,yaml}');
            const items: MigrationItem[] = [];

            for (const file of files) {
                const content = await vscode.workspace.fs.readFile(file);
                const text = Buffer.from(content).toString('utf-8');
                if (text.includes('version:') && text.includes('steps:')) {
                    items.push(new MigrationItem(
                        path.basename(file.fsPath),
                        vscode.TreeItemCollapsibleState.None,
                        {
                            command: 'migrator.analyzePipeline',
                            title: 'Analyze Pipeline',
                            arguments: [file]
                        }
                    ));
                }
            }
            return items;
        }
    }
}

class MigrationItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState,
        public readonly command?: vscode.Command
    ) {
        super(label, collapsibleState);
        this.tooltip = `${this.label}`;
        this.description = 'Codefresh Pipeline';
    }

    iconPath = new vscode.ThemeIcon('rocket');
}
