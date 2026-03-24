import * as vscode from 'vscode';

export class StateService {
    constructor(private context: vscode.ExtensionContext) {}

    getAccounts(): string[] {
        return this.context.workspaceState.get<string[]>('vtexAccounts', []);
    }

    async addAccount(account: string): Promise<boolean> {
        const accounts = this.getAccounts();
        if (!accounts.includes(account)) {
            accounts.push(account);
            await this.context.workspaceState.update('vtexAccounts', accounts);
            return true;
        }
        return false;
    }

    async removeAccount(account: string): Promise<void> {
        const accounts = this.getAccounts().filter(a => a !== account);
        await this.context.workspaceState.update('vtexAccounts', accounts);
    }

    getCurrentAccount(): string | undefined {
        return this.context.workspaceState.get<string>('currentAccount');
    }

    async setCurrentAccount(account: string): Promise<void> {
        await this.context.workspaceState.update('currentAccount', account);
    }

    getWorkspaces(): string[] {
        return this.context.workspaceState.get<string[]>('vtexWorkspaces', []);
    }

    async addWorkspace(workspace: string): Promise<boolean> {
        const workspaces = this.getWorkspaces();
        if (!workspaces.includes(workspace)) {
            workspaces.push(workspace);
            await this.context.workspaceState.update('vtexWorkspaces', workspaces);
            return true;
        }
        return false;
    }

    async removeWorkspace(workspace: string): Promise<void> {
        const workspaces = this.getWorkspaces().filter(w => w !== workspace);
        await this.context.workspaceState.update('vtexWorkspaces', workspaces);
    }

    getCurrentWorkspace(): string | undefined {
        return this.context.workspaceState.get<string>('currentWorkspace');
    }

    async setCurrentWorkspace(workspace: string): Promise<void> {
        await this.context.workspaceState.update('currentWorkspace', workspace);
    }

    getLastLoginTime(account: string): number | undefined {
        const loginTimes = this.context.workspaceState.get<{[key: string]: number}>('loginTimes', {});
        return loginTimes[account];
    }

    async saveLoginTime(account: string): Promise<void> {
        const loginTimes = this.context.workspaceState.get<{[key: string]: number}>('loginTimes', {});
        loginTimes[account] = Date.now();
        await this.context.workspaceState.update('loginTimes', loginTimes);
    }
}
