import * as vscode from 'vscode';
import { VtexSidebarProvider } from './providers/VtexSidebarProvider';
import { StateService } from './services/state';

export function activate(context: vscode.ExtensionContext) {
    console.log('VTEX CLI GUI está ativa!');

    // Inicializa o serviço de estado
    const stateService = new StateService(context);

    // Registra o provider da webview na sidebar
    const provider = new VtexSidebarProvider(context.extensionUri, context, stateService);
    
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider('vtex-cli-gui.sidebarView', provider)
    );

    // Registro de Comandos Globais
    context.subscriptions.push(
        vscode.commands.registerCommand('vtex-cli-gui.refreshWhoami', () => {
            provider.refreshWhoami();
        }),
        vscode.commands.registerCommand('vtex-cli-gui.selectAccount', () => {
            provider.showAccountPicker();
        }),
        vscode.commands.registerCommand('vtex-cli-gui.selectWorkspace', () => {
            provider.showWorkspacePicker();
        }),
        vscode.commands.registerCommand('vtex-cli-gui.openPanel', () => {
            const panel = vscode.window.createWebviewPanel(
                'vtexCLIPanel',
                'VTEX CLI',
                vscode.ViewColumn.One,
                { enableScripts: true, retainContextWhenHidden: true }
            );
            panel.webview.html = provider.getWebviewContent();
            
            // Reutiliza o message handler do provider para o panel
            panel.webview.onDidReceiveMessage(
                message => {
                    // O provider já tem a lógica no resolveWebviewView,
                    // mas aqui podemos simular ou passar para os métodos do provider
                    vscode.commands.executeCommand('vtex-cli-gui.refreshWhoami');
                },
                undefined,
                context.subscriptions
            );
        })
    );
}

export function deactivate() {}
