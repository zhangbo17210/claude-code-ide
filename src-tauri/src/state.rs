use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use tokio::process::Child;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ClaudeStatus {
    pub is_running: bool,
    pub session_id: Option<String>,
    pub workspace_path: Option<String>,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct FileEntry {
    pub name: String,
    pub path: String,
    pub is_dir: bool,
    pub size: u64,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct WorkspaceInfo {
    pub name: String,
    pub path: String,
    pub git_branch: Option<String>,
    pub has_claude_md: bool,
}

pub struct AppState {
    pub claude_process: Mutex<Option<Child>>,
    pub current_session_id: Mutex<Option<String>>,
    pub workspace_path: Mutex<Option<String>>,
}

impl AppState {
    pub fn new() -> Self {
        Self {
            claude_process: Mutex::new(None),
            current_session_id: Mutex::new(None),
            workspace_path: Mutex::new(None),
        }
    }
}
