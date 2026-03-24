export interface SidebarI18n {
    accounts: string;
    workspaces: string;
    quickCommands: string;
    terminal: string;
    refresh: string;
    addAccount: string;
    addWorkspace: string;
    clear: string;
    whoami: string;
    listApps: string;
    link: string;
    wsList: string;
    wsReset: string;
    noAccounts: string;
    noWorkspaces: string;
    active: string;
    login: string;
    use: string;
    update: string;
    executing: string;
    success: string;
    error: string;
}

export function getSidebarHtml(i18n: SidebarI18n): string {
    return `<!DOCTYPE html>
<html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>VTEX CLI</title>
        <style>
            body {
                padding: 10px;
                color: var(--vscode-foreground);
                font-family: var(--vscode-font-family);
                font-size: 13px;
            }
            h2 {
                font-size: 14px;
                margin: 10px 0 8px 0;
                color: var(--vscode-foreground);
            }
            .section-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 8px;
            }
            .section-header h2 {
                margin: 0;
            }
            .btn-refresh {
                background: var(--vscode-button-secondaryBackground);
                color: var(--vscode-button-secondaryForeground);
                padding: 4px 10px;
                font-size: 11px;
                margin: 0;
                border-radius: 3px;
            }
            .btn-refresh:hover {
                background: var(--vscode-button-secondaryHoverBackground);
            }
            button {
                background: var(--vscode-button-background);
                color: var(--vscode-button-foreground);
                border: none;
                padding: 6px 12px;
                cursor: pointer;
                margin: 3px 3px 3px 0;
                font-size: 12px;
                border-radius: 2px;
            }
            button:hover {
                background: var(--vscode-button-hoverBackground);
            }
            .section {
                margin: 15px 0;
                padding-bottom: 10px;
                border-bottom: 1px solid var(--vscode-panel-border);
            }
            .account-item {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 6px 8px;
                margin: 4px 0;
                background: var(--vscode-list-hoverBackground);
                border-radius: 3px;
            }
            .account-item.active {
                background: var(--vscode-list-activeSelectionBackground);
                color: var(--vscode-list-activeSelectionForeground);
            }
            .account-name {
                flex: 1;
                font-weight: 500;
            }
            .account-badge {
                background: var(--vscode-badge-background);
                color: var(--vscode-badge-foreground);
                padding: 2px 6px;
                border-radius: 10px;
                font-size: 10px;
                margin-right: 8px;
            }
            .btn-small {
                padding: 4px 8px;
                font-size: 11px;
            }
            .btn-add {
                background: var(--vscode-button-secondaryBackground);
                color: var(--vscode-button-secondaryForeground);
                width: 100%;
                margin-top: 5px;
            }
            .btn-add:hover {
                background: var(--vscode-button-secondaryHoverBackground);
            }
            .empty-state {
                color: var(--vscode-descriptionForeground);
                padding: 10px;
                text-align: center;
                font-size: 12px;
            }
            .terminal {
                background: var(--vscode-terminal-background);
                color: var(--vscode-terminal-foreground);
                font-family: 'Consolas', 'Courier New', monospace;
                font-size: 12px;
                padding: 10px;
                margin-top: 10px;
                border-radius: 4px;
                min-height: 100px;
                max-height: 300px;
                overflow-y: auto;
                border: 1px solid var(--vscode-panel-border);
            }
            .terminal::-webkit-scrollbar {
                width: 10px;
            }
            .terminal::-webkit-scrollbar-track {
                background: var(--vscode-scrollbarSlider-background);
                border-radius: 4px;
            }
            .terminal::-webkit-scrollbar-thumb {
                background: var(--vscode-scrollbarSlider-hoverBackground);
                border-radius: 4px;
            }
            .terminal::-webkit-scrollbar-thumb:hover {
                background: var(--vscode-scrollbarSlider-activeBackground);
            }
            .terminal-line {
                margin: 2px 0;
                line-height: 1.4;
                white-space: pre-wrap;
                word-wrap: break-word;
            }
            .terminal-command {
                color: var(--vscode-terminal-ansiBlue);
                font-weight: bold;
            }
            .terminal-error {
                color: var(--vscode-terminal-ansiRed);
            }
            .terminal-success {
                color: var(--vscode-terminal-ansiGreen);
            }
            .terminal-info {
                color: var(--vscode-terminal-ansiBrightBlack);
            }
            .terminal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 5px;
            }
            .terminal-clear {
                background: transparent;
                color: var(--vscode-descriptionForeground);
                padding: 2px 8px;
                font-size: 11px;
                margin: 0;
            }
        </style>
    </head>
    <body>
        <div class="section">
            <div class="section-header">
                <h2>📋 ${i18n.accounts}</h2>
                <button class="btn-refresh" onclick="window.refreshWhoami()" title="${i18n.refresh}">🔄 ${i18n.refresh}</button>
            </div>
            <div id="accountsList"></div>
            <button class="btn-add" onclick="window.addAccount()">+ ${i18n.addAccount}</button>
        </div>

        <div class="section">
            <h2>🔧 ${i18n.workspaces}</h2>
            <div id="workspacesList"></div>
            <button class="btn-add" onclick="window.addWorkspace()">+ ${i18n.addWorkspace}</button>
        </div>

        <div class="section">
            <h2>⚡ ${i18n.quickCommands}</h2>
            <button onclick="window.executeCommand('vtex whoami')">${i18n.whoami}</button>
            <button onclick="window.executeCommand('vtex list')">${i18n.listApps}</button>
            <button onclick="window.executeCommand('vtex link')">${i18n.link}</button>
            <button onclick="window.executeCommand('vtex workspace list')">${i18n.wsList}</button>
            <button onclick="window.executeCommand('vtex workspace reset')">${i18n.wsReset}</button>
        </div>

        <div class="section">
            <div class="terminal-header">
                <h2>💻 ${i18n.terminal}</h2>
                <button class="terminal-clear" onclick="window.clearTerminal()">✕ ${i18n.clear}</button>
            </div>
            <div id="terminal" class="terminal"></div>
        </div>

    <script>
        (function() {
            const vscode = acquireVsCodeApi();
            let accounts = [];
            let currentAccount = null;
            let workspaces = [];
            let currentWorkspace = null;

            window.addEventListener('message', event => {
                const message = event.data;
                switch (message.command) {
                    case 'updateAccounts':
                        accounts = message.accounts;
                        currentAccount = message.currentAccount;
                        renderAccounts();
                        break;
                    case 'updateWorkspaces':
                        workspaces = message.workspaces;
                        currentWorkspace = message.currentWorkspace;
                        renderWorkspaces();
                        break;
                    case 'commandExecuting':
                        showStatus('${i18n.executing}: ' + message.text, 'info');
                        break;
                    case 'terminalOutput':
                        addTerminalLine(message.text, message.type || 'info');
                        break;
                    case 'loginSuccess':
                        showStatus('✓ ${i18n.success}', 'success');
                        break;
                }
            });

            function showStatus(text, type) {
                const oldStatus = document.getElementById('status');
                if (oldStatus) oldStatus.remove();
                const status = document.createElement('div');
                status.id = 'status';
                status.textContent = text;
                const bgColor = type === 'success' ? 'var(--vscode-testing-iconPassed)' : 
                                 type === 'error' ? 'var(--vscode-testing-iconFailed)' : 
                                 'var(--vscode-statusBar-background)';
                status.style.cssText = 'position: fixed; bottom: 10px; left: 10px; right: 10px; padding: 8px; border-radius: 3px; font-size: 11px; text-align: center; background: ' + bgColor + '; color: var(--vscode-statusBar-foreground);';
                document.body.appendChild(status);
                setTimeout(() => status.remove(), 3000);
            }

            function renderAccounts() {
                const list = document.getElementById('accountsList');
                if (accounts.length === 0) {
                    list.innerHTML = '<div class="empty-state">${i18n.noAccounts}</div>';
                    return;
                }
                list.innerHTML = accounts.map(account => {
                    const isActive = account === currentAccount;
                    const loginBtn = !isActive ? '<button class="btn-small" onclick="window.loginAccount(\\''+account+'\\')">${i18n.login}</button>' : '';
                    return '<div class="account-item ' + (isActive ? 'active' : '') + '">' +
                        '<div class="account-name">' + (isActive ? '<span class="account-badge">${i18n.active}</span>' : '') + account + '</div>' +
                        '<div>' + loginBtn + '<button class="btn-small" onclick="window.removeAccount(\\''+account+'\\')">✕</button></div>' +
                        '</div>';
                }).join('');
            }

            function renderWorkspaces() {
                const list = document.getElementById('workspacesList');
                if (workspaces.length === 0) {
                    list.innerHTML = '<div class="empty-state">${i18n.noWorkspaces}</div>';
                    return;
                }
                list.innerHTML = workspaces.map(workspace => {
                    const isActive = workspace === currentWorkspace;
                    return '<div class="account-item ' + (isActive ? 'active' : '') + '">' +
                        '<div class="account-name">' + (isActive ? '<span class="account-badge">${i18n.active}</span>' : '') + workspace + '</div>' +
                        '<div><button class="btn-small" onclick="window.useWorkspace(\\''+workspace+'\\')">' + (isActive ? '${i18n.update}' : '${i18n.use}') + '</button>' +
                        '<button class="btn-small" onclick="window.removeWorkspace(\\''+workspace+'\\')">✕</button></div>' +
                        '</div>';
                }).join('');
            }

            window.addAccount = () => vscode.postMessage({ command: 'addAccount' });
            window.loginAccount = (account) => vscode.postMessage({ command: 'loginAccount', account });
            window.removeAccount = (account) => vscode.postMessage({ command: 'removeAccount', account });
            window.executeCommand = (text) => vscode.postMessage({ command: 'executeCommand', text });
            window.addWorkspace = () => vscode.postMessage({ command: 'addWorkspace' });
            window.useWorkspace = (workspace) => vscode.postMessage({ command: 'useWorkspace', workspace });
            window.removeWorkspace = (workspace) => vscode.postMessage({ command: 'removeWorkspace', workspace });
            window.refreshWhoami = () => vscode.postMessage({ command: 'refreshWhoami' });
            window.clearTerminal = () => { const t = document.getElementById('terminal'); if (t) t.innerHTML = ''; };

            function addTerminalLine(text, type) {
                const terminal = document.getElementById('terminal');
                if (!terminal) return;
                const line = document.createElement('div');
                line.className = 'terminal-line terminal-' + type;
                line.textContent = text;
                terminal.appendChild(line);
                terminal.scrollTop = terminal.scrollHeight;
            }

            vscode.postMessage({ command: 'getAccounts' });
            vscode.postMessage({ command: 'getWorkspaces' });
        })();
    </script>
</body>
</html>`;
}