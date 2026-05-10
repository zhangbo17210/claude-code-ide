use crate::state::{AppState, ClaudeStatus};
use serde_json::Value;
use std::collections::HashMap;
use std::sync::Arc;
use tauri::{AppHandle, Emitter, State};
use tokio::io::{AsyncBufReadExt, BufReader};
use tokio::process::Command;

#[tauri::command]
pub async fn claude_send_message(
    _state: State<'_, Arc<AppState>>,
    message: String,
    workspace_path: String,
    session_id: Option<String>,
    model: Option<String>,
    env_vars: Option<HashMap<String, String>>,
) -> Result<String, String> {
    let mut cmd = Command::new("claude");
    cmd.arg("-p")
        .arg(&message)
        .arg("--output-format")
        .arg("json")
        .arg("--bare")
        .arg("--dangerously-skip-permissions")
        .current_dir(&workspace_path);

    if let Some(sid) = &session_id {
        cmd.arg("--resume").arg(sid);
    }
    if let Some(m) = &model {
        cmd.arg("--model").arg(m);
    }
    if let Some(vars) = &env_vars {
        for (key, value) in vars {
            cmd.env(key, value);
        }
    }

    let output = cmd
        .output()
        .await
        .map_err(|e| format!("Failed to run claude: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("Claude exited with error: {}", stderr));
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    Ok(stdout.to_string())
}

#[tauri::command]
pub async fn claude_send_message_stream(
    state: State<'_, Arc<AppState>>,
    app_handle: AppHandle,
    message: String,
    workspace_path: String,
    session_id: Option<String>,
    model: Option<String>,
    env_vars: Option<HashMap<String, String>>,
) -> Result<String, String> {
    let mut cmd = Command::new("claude");
    cmd.arg("-p")
        .arg(&message)
        .arg("--output-format")
        .arg("stream-json")
        .arg("--verbose")
        .arg("--bare")
        .arg("--dangerously-skip-permissions")
        .current_dir(&workspace_path)
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::piped());

    if let Some(sid) = &session_id {
        cmd.arg("--resume").arg(sid);
    }
    if let Some(m) = &model {
        cmd.arg("--model").arg(m);
    }
    if let Some(vars) = &env_vars {
        for (key, value) in vars {
            cmd.env(key, value);
        }
    }

    let mut child = cmd
        .spawn()
        .map_err(|e| format!("Failed to spawn claude: {}", e))?;

    // Take stdout before storing the child
    let stdout = child.stdout.take();

    // Store the process handle
    {
        let mut process = state.claude_process.lock().unwrap();
        *process = Some(child);
    }

    let mut final_session_id = session_id.clone();

    if let Some(stdout) = stdout {
        let reader = BufReader::new(stdout);
        let mut lines = reader.lines();

        while let Some(line) = lines
            .next_line()
            .await
            .map_err(|e| format!("Failed to read line: {}", e))?
        {
            if line.trim().is_empty() {
                continue;
            }

            // Try to parse as JSON
            match serde_json::from_str::<Value>(&line) {
                Ok(event) => {
                    // Extract session_id from init event
                    if event.get("type").and_then(|t| t.as_str()) == Some("system") {
                        if event.get("subtype").and_then(|s| s.as_str()) == Some("init") {
                            if let Some(sid) = event.get("session_id").and_then(|s| s.as_str()) {
                                final_session_id = Some(sid.to_string());
                                let mut sid_lock = state.current_session_id.lock().unwrap();
                                *sid_lock = Some(sid.to_string());
                            }
                        }
                    }

                    // Emit event to frontend
                    app_handle
                        .emit("claude://stream-event", &event)
                        .map_err(|e| format!("Failed to emit event: {}", e))?;
                }
                Err(_) => {
                    // Non-JSON line, emit as raw text
                    let raw_event = serde_json::json!({
                        "type": "raw",
                        "content": line
                    });
                    app_handle
                        .emit("claude://stream-event", &raw_event)
                        .map_err(|e| format!("Failed to emit event: {}", e))?;
                }
            }
        }
    }

    // Wait for process to finish - take child out of state first
    let child_opt = {
        let mut process = state.claude_process.lock().unwrap();
        process.take()
    };

    if let Some(mut child) = child_opt {
        let _ = child.wait().await;
    }

    Ok(final_session_id.unwrap_or_default())
}

#[tauri::command]
pub async fn claude_abort(state: State<'_, Arc<AppState>>) -> Result<(), String> {
    // Take child out of state first to avoid holding lock across await
    let child_opt = {
        let mut process = state.claude_process.lock().unwrap();
        process.take()
    };

    if let Some(mut child) = child_opt {
        child
            .kill()
            .await
            .map_err(|e| format!("Failed to kill process: {}", e))?;
    }
    Ok(())
}

#[tauri::command]
pub async fn claude_get_status(state: State<'_, Arc<AppState>>) -> Result<ClaudeStatus, String> {
    let is_running = {
        let process = state.claude_process.lock().unwrap();
        process.is_some()
    };

    let session_id = {
        let sid = state.current_session_id.lock().unwrap();
        sid.clone()
    };

    let workspace_path = {
        let wp = state.workspace_path.lock().unwrap();
        wp.clone()
    };

    Ok(ClaudeStatus {
        is_running,
        session_id,
        workspace_path,
    })
}
