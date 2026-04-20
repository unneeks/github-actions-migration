import * as yaml from 'js-yaml';

export interface GitHubActionStep {
    name?: string;
    uses?: string;
    run?: string;
    with?: Record<string, any>;
    env?: Record<string, string>;
    [key: string]: any;
}

export interface GitHubActionJob {
    'runs-on': string;
    steps: GitHubActionStep[];
    services?: Record<string, any>;
}

export interface GitHubActionWorkflow {
    name: string;
    on: any;
    jobs: Record<string, GitHubActionJob>;
}

export class GitHubActionsGenerator {
    public static generate(workflow: GitHubActionWorkflow): string {
        return yaml.dump(workflow, { indent: 2, lineWidth: -1 });
    }

    public static createDefaultWorkflow(name: string): GitHubActionWorkflow {
        return {
            name,
            on: {
                push: {
                    branches: ['main']
                },
                pull_request: {
                    branches: ['main']
                }
            },
            jobs: {
                build: {
                    'runs-on': 'ubuntu-latest',
                    steps: []
                }
            }
        };
    }
}
