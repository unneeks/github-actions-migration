import * as vscode from 'vscode';
import * as path from 'path';

export class MapperRunsExplorerProvider implements vscode.TreeDataProvider<MapperRunItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<MapperRunItem | undefined | void> = new vscode.EventEmitter<MapperRunItem | undefined | void>();
    readonly onDidChangeTreeData: vscode.Event<MapperRunItem | undefined | void> = this._onDidChangeTreeData.event;

    constructor(private workspaceRoot: string | undefined) {}

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: MapperRunItem): vscode.TreeItem {
        return element;
    }

    async getChildren(element?: MapperRunItem): Promise<MapperRunItem[]> {
        if (!this.workspaceRoot) {
            return [];
        }

        if (element) {
            return [];
        } else {
            const allFiles = await vscode.workspace.findFiles('**/*.map.json');
            
            const items: MapperRunItem[] = [];

            for (const file of allFiles) {
                items.push(new MapperRunItem(
                    path.basename(file.fsPath),
                    vscode.TreeItemCollapsibleState.None,
                    {
                        command: 'migrator.openMapperRun',
                        title: 'Open Mapper Run',
                        arguments: [file.fsPath]
                    }
                ));
            }
            return items;
        }
    }
}

export class MapperRunItem extends vscode.TreeItem {
    constructor(
        public readonly label: string,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState,
        public readonly command?: vscode.Command
    ) {
        super(label, collapsibleState);
        this.tooltip = `${this.label}`;
        this.description = 'Mapper Run Result';
    }

    iconPath = new vscode.ThemeIcon('json');
}
