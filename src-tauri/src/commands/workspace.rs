use crate::state::{AppState, WorkspaceInfo};
use std::path::Path;
use std::sync::Arc;
use tauri::State;

#[tauri::command]
pub async fn open_workspace(
    state: State<'_, Arc<AppState>>,
    path: String,
) -> Result<WorkspaceInfo, String> {
    let path_obj = Path::new(&path);

    if !path_obj.exists() {
        return Err(format!("Path does not exist: {}", path));
    }

    if !path_obj.is_dir() {
        return Err(format!("Path is not a directory: {}", path));
    }

    let name = path_obj
        .file_name()
        .map(|n| n.to_string_lossy().to_string())
        .unwrap_or_else(|| "Workspace".to_string());

    // Check for git branch
    let git_branch = get_git_branch(&path).await;

    // Check for CLAUDE.md
    let has_claude_md = path_obj.join("CLAUDE.md").exists();

    // Store workspace path
    {
        let mut workspace_path = state.workspace_path.lock().unwrap();
        *workspace_path = Some(path.clone());
    }

    Ok(WorkspaceInfo {
        name,
        path,
        git_branch,
        has_claude_md,
    })
}

#[tauri::command]
pub async fn get_workspace_info(
    _state: State<'_, Arc<AppState>>,
    path: String,
) -> Result<WorkspaceInfo, String> {
    let path_obj = Path::new(&path);

    if !path_obj.exists() {
        return Err(format!("Path does not exist: {}", path));
    }

    let name = path_obj
        .file_name()
        .map(|n| n.to_string_lossy().to_string())
        .unwrap_or_else(|| "Workspace".to_string());

    let git_branch = get_git_branch(&path).await;
    let has_claude_md = path_obj.join("CLAUDE.md").exists();

    Ok(WorkspaceInfo {
        name,
        path,
        git_branch,
        has_claude_md,
    })
}

async fn get_git_branch(path: &str) -> Option<String> {
    use tokio::process::Command;

    let output = Command::new("git")
        .args(["rev-parse", "--abbrev-ref", "HEAD"])
        .current_dir(path)
        .output()
        .await;

    match output {
        Ok(output) if output.status.success() => {
            let branch = String::from_utf8_lossy(&output.stdout).trim().to_string();
            if branch.is_empty() { None } else { Some(branch) }
        }
        _ => None,
    }
}
