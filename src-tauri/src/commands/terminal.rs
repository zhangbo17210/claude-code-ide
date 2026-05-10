use crate::state::{TerminalInstance, TerminalState};
use portable_pty::{CommandBuilder, NativePtySystem, PtySize, PtySystem};
use std::io::{Read, Write};
use std::sync::Arc;
use tauri::{AppHandle, Emitter, State};

#[tauri::command]
pub async fn terminal_spawn(
    app_handle: AppHandle,
    state: State<'_, Arc<TerminalState>>,
    id: String,
    shell: Option<String>,
    cwd: Option<String>,
) -> Result<(), String> {
    // Kill existing terminal with this ID if any
    {
        let mut terminals = state.terminals.lock().unwrap();
        if let Some(mut inst) = terminals.remove(&id) {
            let _ = inst.child.kill();
        }
    }

    let pty_system = NativePtySystem::default();
    let pty = pty_system
        .openpty(PtySize {
            rows: 24,
            cols: 80,
            pixel_width: 0,
            pixel_height: 0,
        })
        .map_err(|e| format!("Failed to open PTY: {}", e))?;

    let shell_path = shell.unwrap_or_else(|| {
        std::env::var("SHELL").unwrap_or_else(|_| "/bin/zsh".to_string())
    });

    let mut cmd = CommandBuilder::new(&shell_path);
    if let Some(ref dir) = cwd {
        cmd.cwd(dir);
    }

    let child = pty
        .slave
        .spawn_command(cmd)
        .map_err(|e| format!("Failed to spawn shell: {}", e))?;

    let reader = pty
        .master
        .try_clone_reader()
        .map_err(|e| format!("Failed to clone reader: {}", e))?;
    let writer = pty
        .master
        .take_writer()
        .map_err(|e| format!("Failed to take writer: {}", e))?;
    let master = pty.master;

    // Store instance
    {
        let mut terminals = state.terminals.lock().unwrap();
        terminals.insert(
            id.clone(),
            TerminalInstance {
                writer,
                child,
                master,
            },
        );
    }

    // Spawn background task to read PTY output
    let emit_id = id.clone();
    tokio::task::spawn_blocking(move || {
        let mut reader = reader;
        let mut buf = [0u8; 8192];
        loop {
            match reader.read(&mut buf) {
                Ok(0) => break,
                Ok(n) => {
                    let data = String::from_utf8_lossy(&buf[..n]).to_string();
                    let _ = app_handle.emit(
                        "terminal://output",
                        serde_json::json!({ "id": emit_id, "data": data }),
                    );
                }
                Err(_) => break,
            }
        }
    });

    Ok(())
}

#[tauri::command]
pub async fn terminal_write(
    state: State<'_, Arc<TerminalState>>,
    id: String,
    data: String,
) -> Result<(), String> {
    let mut terminals = state
        .terminals
        .lock()
        .map_err(|e| format!("Lock error: {}", e))?;
    if let Some(inst) = terminals.get_mut(&id) {
        inst.writer
            .write_all(data.as_bytes())
            .map_err(|e| format!("Write error: {}", e))?;
        inst.writer
            .flush()
            .map_err(|e| format!("Flush error: {}", e))?;
        Ok(())
    } else {
        Err(format!("Terminal {} not found", id))
    }
}

#[tauri::command]
pub async fn terminal_resize(
    state: State<'_, Arc<TerminalState>>,
    id: String,
    cols: u16,
    rows: u16,
) -> Result<(), String> {
    let terminals = state
        .terminals
        .lock()
        .map_err(|e| format!("Lock error: {}", e))?;
    if let Some(inst) = terminals.get(&id) {
        inst.master
            .resize(PtySize {
                rows,
                cols,
                pixel_width: 0,
                pixel_height: 0,
            })
            .map_err(|e| format!("Resize error: {}", e))?;
        Ok(())
    } else {
        Err(format!("Terminal {} not found", id))
    }
}

#[tauri::command]
pub async fn terminal_kill(
    state: State<'_, Arc<TerminalState>>,
    id: String,
) -> Result<(), String> {
    let mut terminals = state
        .terminals
        .lock()
        .map_err(|e| format!("Lock error: {}", e))?;
    if let Some(mut inst) = terminals.remove(&id) {
        let _ = inst.child.kill();
    }
    Ok(())
}

#[tauri::command]
pub async fn terminal_kill_all(
    state: State<'_, Arc<TerminalState>>,
) -> Result<(), String> {
    let mut terminals = state
        .terminals
        .lock()
        .map_err(|e| format!("Lock error: {}", e))?;
    for (_, mut inst) in terminals.drain() {
        let _ = inst.child.kill();
    }
    Ok(())
}
