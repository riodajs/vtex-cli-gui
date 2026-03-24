import * as vscode from 'vscode';
import { spawn } from 'child_process';

export interface CommandResult {
    stdout: string;
    stderr: string;
    code: number;
}

export async function executeVtexCommand(
    command: string, 
    onOutput?: (data: string, type: 'info' | 'error') => void
): Promise<void> {
    return new Promise((resolve, reject) => {
        const cwd = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
        
        const child = spawn(command, [], {
            shell: true,
            cwd
        });

        child.stdout?.on('data', (data) => {
            onOutput?.(data.toString(), 'info');
        });

        child.stderr?.on('data', (data) => {
            onOutput?.(data.toString(), 'error');
        });

        child.on('close', (code) => {
            if (code === 0) {
                resolve();
            } else {
                reject(new Error(vscode.l10n.t('commandFailed', code ?? 'unknown')));
            }
        });

        child.on('error', (err) => {
            reject(err);
        });
    });
}

export async function runVtexWhoami(): Promise<string> {
    const { exec } = require('child_process');
    const { promisify } = require('util');
    const execPromise = promisify(exec);
    const cwd = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;

    const { stdout, stderr } = await execPromise('vtex whoami', { cwd });
    return stdout + stderr;
}
