use crate::state::{GitBranch, GitCommit, GitFileStatus};
use tokio::process::Command;

fn git_cmd(workspace_path: &str) -> Command {
    let mut cmd = Command::new("git");
    cmd.current_dir(workspace_path);
    cmd
}

#[tauri::command]
pub async fn git_status(workspace_path: String) -> Result<Vec<GitFileStatus>, String> {
    let output = git_cmd(&workspace_path)
        .args(["status", "--porcelain=v1"])
        .output()
        .await
        .map_err(|e| format!("Failed to run git status: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("git status failed: {}", stderr));
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let mut files = Vec::new();

    for line in stdout.lines() {
        if line.len() < 3 {
            continue;
        }
        let index_status = &line[0..1];
        let worktree_status = &line[1..2];
        let path = line[3..].trim().to_string();

        // Staged changes (index status)
        if index_status != " " && index_status != "?" {
            files.push(GitFileStatus {
                path: path.clone(),
                status: index_status.to_string(),
                staged: true,
            });
        }

        // Unstaged changes (worktree status) or untracked
        if worktree_status != " " || index_status == "?" {
            let status = if index_status == "?" {
                "??".to_string()
            } else {
                worktree_status.to_string()
            };
            files.push(GitFileStatus {
                path,
                status,
                staged: false,
            });
        }
    }

    Ok(files)
}

#[tauri::command]
pub async fn git_diff(
    workspace_path: String,
    file_path: Option<String>,
    staged: Option<bool>,
) -> Result<String, String> {
    let mut args = vec!["diff".to_string()];
    if staged.unwrap_or(false) {
        args.push("--staged".to_string());
    }
    if let Some(ref fp) = file_path {
        args.push("--".to_string());
        args.push(fp.clone());
    }

    let output = git_cmd(&workspace_path)
        .args(&args)
        .output()
        .await
        .map_err(|e| format!("Failed to run git diff: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("git diff failed: {}", stderr));
    }

    Ok(String::from_utf8_lossy(&output.stdout).to_string())
}

#[tauri::command]
pub async fn git_log(
    workspace_path: String,
    max_count: Option<usize>,
) -> Result<Vec<GitCommit>, String> {
    let count = max_count.unwrap_or(50).to_string();
    let format = "%H|%an|%ai|%s";
    let output = git_cmd(&workspace_path)
        .args(["log", &format!("--format={}", format), &format!("-{}", count)])
        .output()
        .await
        .map_err(|e| format!("Failed to run git log: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("git log failed: {}", stderr));
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let mut commits = Vec::new();

    for line in stdout.lines() {
        let parts: Vec<&str> = line.splitn(4, '|').collect();
        if parts.len() >= 4 {
            commits.push(GitCommit {
                hash: parts[0].to_string(),
                author: parts[1].to_string(),
                date: parts[2].to_string(),
                message: parts[3].to_string(),
            });
        }
    }

    Ok(commits)
}

#[tauri::command]
pub async fn git_commit(
    workspace_path: String,
    message: String,
    amend: Option<bool>,
) -> Result<String, String> {
    let mut args = vec!["commit", "-m", &message];
    if amend.unwrap_or(false) {
        args.push("--amend");
    }

    let output = git_cmd(&workspace_path)
        .args(&args)
        .output()
        .await
        .map_err(|e| format!("Failed to run git commit: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("git commit failed: {}", stderr));
    }

    Ok(String::from_utf8_lossy(&output.stdout).to_string())
}

#[tauri::command]
pub async fn git_stage(workspace_path: String, paths: Vec<String>) -> Result<(), String> {
    let mut cmd = git_cmd(&workspace_path);
    cmd.arg("add");
    for p in &paths {
        cmd.arg(p);
    }

    let output = cmd
        .output()
        .await
        .map_err(|e| format!("Failed to run git add: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("git add failed: {}", stderr));
    }

    Ok(())
}

#[tauri::command]
pub async fn git_unstage(workspace_path: String, paths: Vec<String>) -> Result<(), String> {
    let mut cmd = git_cmd(&workspace_path);
    cmd.args(["restore", "--staged"]);
    for p in &paths {
        cmd.arg(p);
    }

    let output = cmd
        .output()
        .await
        .map_err(|e| format!("Failed to run git restore: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("git restore --staged failed: {}", stderr));
    }

    Ok(())
}

#[tauri::command]
pub async fn git_discard(workspace_path: String, paths: Vec<String>) -> Result<(), String> {
    // Discard unstaged changes: git checkout -- <paths>
    let mut cmd = git_cmd(&workspace_path);
    cmd.args(["checkout", "--"]);
    for p in &paths {
        cmd.arg(p);
    }

    let output = cmd
        .output()
        .await
        .map_err(|e| format!("Failed to run git checkout: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("git checkout -- failed: {}", stderr));
    }

    Ok(())
}

#[tauri::command]
pub async fn git_push(
    workspace_path: String,
    remote: Option<String>,
    branch: Option<String>,
) -> Result<String, String> {
    let mut args = vec!["push"];
    let remote_str = remote.as_deref().unwrap_or("origin");
    args.push(remote_str);
    if let Some(ref b) = branch {
        args.push(b);
    }

    let output = git_cmd(&workspace_path)
        .args(&args)
        .output()
        .await
        .map_err(|e| format!("Failed to run git push: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("git push failed: {}", stderr));
    }

    let stderr = String::from_utf8_lossy(&output.stderr);
    Ok(stderr.to_string())
}

#[tauri::command]
pub async fn git_pull(
    workspace_path: String,
    remote: Option<String>,
    branch: Option<String>,
) -> Result<String, String> {
    let mut args = vec!["pull"];
    let remote_str = remote.as_deref().unwrap_or("origin");
    args.push(remote_str);
    if let Some(ref b) = branch {
        args.push(b);
    }

    let output = git_cmd(&workspace_path)
        .args(&args)
        .output()
        .await
        .map_err(|e| format!("Failed to run git pull: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("git pull failed: {}", stderr));
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    Ok(stdout.to_string())
}

#[tauri::command]
pub async fn git_branches(workspace_path: String) -> Result<Vec<GitBranch>, String> {
    let output = git_cmd(&workspace_path)
        .args(["branch", "-a"])
        .output()
        .await
        .map_err(|e| format!("Failed to run git branch: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("git branch failed: {}", stderr));
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    let mut branches = Vec::new();

    for line in stdout.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }
        let is_current = trimmed.starts_with('*');
        let name = if is_current {
            trimmed[2..].trim().to_string()
        } else {
            trimmed.to_string()
        };

        // Skip HEAD pointers
        if name.starts_with("HEAD") {
            continue;
        }

        let is_remote = name.starts_with("remotes/");
        let display_name = if is_remote {
            name.strip_prefix("remotes/").unwrap_or(&name).to_string()
        } else {
            name
        };

        branches.push(GitBranch {
            name: display_name,
            is_current,
            is_remote,
        });
    }

    Ok(branches)
}

#[tauri::command]
pub async fn git_checkout(workspace_path: String, branch: String) -> Result<String, String> {
    let output = git_cmd(&workspace_path)
        .args(["checkout", &branch])
        .output()
        .await
        .map_err(|e| format!("Failed to run git checkout: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("git checkout failed: {}", stderr));
    }

    Ok(String::from_utf8_lossy(&output.stdout).to_string())
}

#[tauri::command]
pub async fn git_create_branch(workspace_path: String, name: String) -> Result<String, String> {
    let output = git_cmd(&workspace_path)
        .args(["checkout", "-b", &name])
        .output()
        .await
        .map_err(|e| format!("Failed to create branch: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("git checkout -b failed: {}", stderr));
    }

    Ok(String::from_utf8_lossy(&output.stdout).to_string())
}
