use portable_pty::{Child as PtyChild, MasterPty};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::io::Write;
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
pub struct SearchResult {
    pub path: String,
    pub name: String,
    pub line_number: u32,
    pub line_text: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct WorkspaceInfo {
    pub name: String,
    pub path: String,
    pub git_branch: Option<String>,
    pub has_claude_md: bool,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct GitFileStatus {
    pub path: String,
    pub status: String,
    pub staged: bool,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct GitCommit {
    pub hash: String,
    pub author: String,
    pub date: String,
    pub message: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct GitBranch {
    pub name: String,
    pub is_current: bool,
    pub is_remote: bool,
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

pub struct TerminalInstance {
    pub writer: Box<dyn Write + Send>,
    pub child: Box<dyn PtyChild + Send>,
    pub master: Box<dyn MasterPty + Send>,
}

pub struct TerminalState {
    pub terminals: Mutex<HashMap<String, TerminalInstance>>,
}

impl TerminalState {
    pub fn new() -> Self {
        Self {
            terminals: Mutex::new(HashMap::new()),
        }
    }
}
