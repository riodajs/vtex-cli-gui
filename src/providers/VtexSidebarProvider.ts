import * as vscode from 'vscode';
import { StateService } from '../services/state';
import { executeVtexCommand, runVtexWhoami } from '../services/vtexCli';
import { getSidebarHtml, SidebarI18n } from '../ui/sidebarHtml';

export class VtexSidebarProvider implements vscode.WebviewViewProvider {
    private _view?: vscode.WebviewView;
    private _terminal?: vscode.Terminal;
    private _accountStatusBar: vscode.StatusBarItem;
    private _workspaceStatusBar: vscode.StatusBarItem;
    private _refreshStatusBar: vscode.StatusBarItem;

    constructor(
        private readonly _extensionUri: vscode.Uri,
        private readonly _context: vscode.ExtensionContext,
        private readonly _state: StateService
    ) {
        // Inicializa Status Bars
        this._accountStatusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
        this._accountStatusBar.command = 'vtex-cli-gui.selectAccount';
        this._accountStatusBar.tooltip = vscode.l10n.t('accountStatusBarTooltip');
        this._accountStatusBar.show();

        this._workspaceStatusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 99);
        this._workspaceStatusBar.command = 'vtex-cli-gui.selectWorkspace';
        this._workspaceStatusBar.tooltip = vscode.l10n.t('workspaceStatusBarTooltip');
        this._workspaceStatusBar.show();

        this._refreshStatusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 98);
        this._refreshStatusBar.text = '$(sync)';
        this._refreshStatusBar.tooltip = vscode.l10n.t('refreshStatusBarTooltip');
        this._refreshStatusBar.command = 'vtex-cli-gui.refreshWhoami';
        this._refreshStatusBar.show();

        this.updateStatusBars();

        vscode.window.onDidCloseTerminal(terminal => {
            if (terminal === this._terminal) {
                this._terminal = undefined;
            }
        });
    }

    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        _context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken
    ) {
        this._view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri]
        };

        webviewView.webview.html = this.getWebviewContent();

        this.updateAccounts();
        this.updateWorkspaces();

        webviewView.webview.onDidReceiveMessage(async data => {
            try {
                switch (data.command) {
                    case 'addAccount': await this.addAccount(); break;
                    case 'loginAccount': await this.loginAccount(data.account); break;
                    case 'removeAccount': await this.removeAccount(data.account); break;
                    case 'executeCommand': await this.executeVtexCommandWrapper(data.text); break;
                    case 'getAccounts': this.updateAccounts(); break;
                    case 'addWorkspace': await this.addWorkspace(); break;
                    case 'useWorkspace': await this.useWorkspace(data.workspace); break;
                    case 'removeWorkspace': await this.removeWorkspace(data.workspace); break;
                    case 'getWorkspaces': this.updateWorkspaces(); break;
                    case 'refreshWhoami': await this.refreshWhoami(); break;
                }
            } catch (error) {
                vscode.window.showErrorMessage('Erro: ' + error);
            }
        });
    }

    // --- Lógica de Accounts ---
    private async addAccount() {
        const account = await vscode.window.showInputBox({
            prompt: vscode.l10n.t('addAccountPrompt'),
            placeHolder: vscode.l10n.t('addAccountPlaceholder')
        });

        if (account) {
            const success = await this._state.addAccount(account);
            if (success) {
                this.updateAccounts();
                vscode.window.showInformationMessage(vscode.l10n.t('accountAdded', account));
            } else {
                vscode.window.showWarningMessage(vscode.l10n.t('accountExists', account));
            }
        }
    }

    private async removeAccount(account: string) {
        await this._state.removeAccount(account);
        this.updateAccounts();
        vscode.window.showInformationMessage(vscode.l10n.t('accountRemoved', account));
    }

    private async loginAccount(account: string) {
        const lastLoginTime = this._state.getLastLoginTime(account);
        const hoursSinceLogin = lastLoginTime ? (Date.now() - lastLoginTime) / (1000 * 60 * 60) : 24;
        
        if (hoursSinceLogin < 23) {
            await this.executeVtexCommandWrapper(`vtex switch ${account}`);
        } else {
            await this.executeLoginCommand(`vtex login ${account}`);
        }
        
        await this._state.setCurrentAccount(account);
        this.updateAccounts();
    }

    private updateAccounts() {
        this._view?.webview.postMessage({
            command: 'updateAccounts',
            accounts: this._state.getAccounts(),
            currentAccount: this._state.getCurrentAccount()
        });
        this.updateStatusBars();
    }

    // --- Lógica de Workspaces ---
    private async addWorkspace() {
        const workspace = await vscode.window.showInputBox({
            prompt: vscode.l10n.t('addWorkspacePrompt'),
            placeHolder: vscode.l10n.t('addWorkspacePlaceholder')
        });

        if (workspace) {
            const success = await this._state.addWorkspace(workspace);
            if (success) {
                this.updateWorkspaces();
                vscode.window.showInformationMessage(vscode.l10n.t('workspaceAdded', workspace));
            } else {
                vscode.window.showWarningMessage(vscode.l10n.t('workspaceExists', workspace));
            }
        }
    }

    private async removeWorkspace(workspace: string) {
        await this._state.removeWorkspace(workspace);
        this.updateWorkspaces();
        vscode.window.showInformationMessage(vscode.l10n.t('workspaceRemoved', workspace));
    }

    private async useWorkspace(workspace: string) {
        await this.executeVtexCommandWrapper(`vtex use ${workspace}`);
        await this._state.setCurrentWorkspace(workspace);
        this.updateWorkspaces();
    }

    private updateWorkspaces() {
        this._view?.webview.postMessage({
            command: 'updateWorkspaces',
            workspaces: this._state.getWorkspaces(),
            currentWorkspace: this._state.getCurrentWorkspace()
        });
        this.updateStatusBars();
    }

    // --- Helpers UI ---
    private updateStatusBars() {
        const account = this._state.getCurrentAccount();
        const workspace = this._state.getCurrentWorkspace();
        this._accountStatusBar.text = account ? `$(account) ${account}` : `$(account) ${vscode.l10n.t('noAccount')}`;
        this._workspaceStatusBar.text = workspace ? `$(layers) ${workspace}` : `$(layers) ${vscode.l10n.t('noWorkspace')}`;
    }

    public async refreshWhoami() {
        this._view?.webview.postMessage({ command: 'terminalOutput', text: '> vtex whoami', type: 'command' });
        
        try {
            const output = await runVtexWhoami();
            this._view?.webview.postMessage({ command: 'terminalOutput', text: output.trim(), type: 'info' });
            
            const cleanOutput = output.replace(/\s+/g, ' ').trim();
            const match = cleanOutput.match(/Logged into (\S+) as (\S+) at (\S+)\s+workspace (\S+)/);
            
            if (match) {
                const [, account, , , workspace] = match;
                await this._state.addAccount(account);
                await this._state.addWorkspace(workspace);
                await this._state.setCurrentAccount(account);
                await this._state.setCurrentWorkspace(workspace);
                
                this.updateAccounts();
                this.updateWorkspaces();
                vscode.window.showInformationMessage(vscode.l10n.t('whoamiSuccess', account, workspace));
            }
        } catch (error: any) {
            vscode.window.showErrorMessage(vscode.l10n.t('errorRefreshWhoami'));
            this._view?.webview.postMessage({ command: 'terminalOutput', text: 'Erro: ' + error.message, type: 'error' });
        }
    }

    private async executeVtexCommandWrapper(command: string) {
        if (command.includes('vtex link')) {
            this.executeInIntegratedTerminal(command);
            return;
        }

        this._view?.webview.postMessage({ command: 'terminalOutput', text: '> ' + command, type: 'command' });

        try {
            await executeVtexCommand(command, (text, type) => {
                this._view?.webview.postMessage({ command: 'terminalOutput', text: text.trim(), type });
            });
            this._view?.webview.postMessage({ command: 'terminalOutput', text: '', type: 'info' });
        } catch (err: any) {
            this._view?.webview.postMessage({ command: 'terminalOutput', text: 'Erro: ' + err.message, type: 'error' });
        }
    }

    private async executeLoginCommand(command: string) {
        this._view?.webview.postMessage({ command: 'commandExecuting', text: command });
        this._view?.webview.postMessage({ command: 'terminalOutput', text: '> ' + command, type: 'command' });
        this._view?.webview.postMessage({ command: 'terminalOutput', text: vscode.l10n.t('loginMessage'), type: 'info' });
        this.executeInIntegratedTerminal(command);
    }

    private executeInIntegratedTerminal(command: string) {
        if (!this._terminal) {
            this._terminal = vscode.window.createTerminal('VTEX CLI');
        }
        this._terminal.show();
        this._terminal.sendText(command);
    }

    // Picker methods
    public async showAccountPicker() {
        const accounts = this._state.getAccounts();
        const currentAccount = this._state.getCurrentAccount();
        const items = accounts.map(a => ({ label: a === currentAccount ? `$(check) ${a}` : a, account: a }));
        items.push(
            { label: `$(add) ${vscode.l10n.t('addNewAccount')}`, account: '__ADD__' },
            { label: `$(sync) ${vscode.l10n.t('refreshLabel')}`, account: '__REFRESH__' }
        );

        const selected = await vscode.window.showQuickPick(items, { placeHolder: vscode.l10n.t('selectAccountPlaceholder') });
        if (selected) {
            if (selected.account === '__ADD__') await this.addAccount();
            else if (selected.account === '__REFRESH__') await this.refreshWhoami();
            else if (selected.account !== currentAccount) await this.loginAccount(selected.account);
        }
    }

    public async showWorkspacePicker() {
        const workspaces = this._state.getWorkspaces();
        const currentWorkspace = this._state.getCurrentWorkspace();
        const items = workspaces.map(w => ({ label: w === currentWorkspace ? `$(check) ${w}` : w, workspace: w }));
        items.push(
            { label: `$(add) ${vscode.l10n.t('addNewWorkspace')}`, workspace: '__ADD__' },
            { label: `$(sync) ${vscode.l10n.t('refreshLabel')}`, workspace: '__REFRESH__' }
        );

        const selected = await vscode.window.showQuickPick(items, { placeHolder: vscode.l10n.t('selectWorkspacePlaceholder') });
        if (selected) {
            if (selected.workspace === '__ADD__') await this.addWorkspace();
            else if (selected.workspace === '__REFRESH__') await this.refreshWhoami();
            else if (selected.workspace !== currentWorkspace) await this.useWorkspace(selected.workspace);
        }
    }

    public getWebviewContent(): string {
        const i18n: SidebarI18n = {
            accounts: vscode.l10n.t('accounts'),
            workspaces: vscode.l10n.t('workspaces'),
            quickCommands: vscode.l10n.t('quickCommands'),
            terminal: vscode.l10n.t('terminal'),
            refresh: vscode.l10n.t('refresh'),
            addAccount: vscode.l10n.t('addAccount'),
            addWorkspace: vscode.l10n.t('addWorkspace'),
            clear: vscode.l10n.t('clear'),
            whoami: vscode.l10n.t('whoami'),
            listApps: vscode.l10n.t('listApps'),
            link: vscode.l10n.t('link'),
            wsList: vscode.l10n.t('wsList'),
            wsReset: vscode.l10n.t('wsReset'),
            noAccounts: vscode.l10n.t('noAccounts'),
            noWorkspaces: vscode.l10n.t('noWorkspaces'),
            active: vscode.l10n.t('active'),
            login: vscode.l10n.t('login'),
            use: vscode.l10n.t('use'),
            update: vscode.l10n.t('update'),
            executing: vscode.l10n.t('executing'),
            success: vscode.l10n.t('success'),
            error: vscode.l10n.t('error')
        };
        return getSidebarHtml(i18n);
    }
}
