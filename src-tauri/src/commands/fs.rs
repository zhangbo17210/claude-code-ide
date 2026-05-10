use crate::state::{FileEntry, SearchResult};
use std::path::Path;
use tauri::{AppHandle, Emitter};

#[tauri::command]
pub async fn read_file(path: String) -> Result<String, String> {
    tokio::fs::read_to_string(&path)
        .await
        .map_err(|e| format!("Failed to read file {}: {}", path, e))
}

#[tauri::command]
pub async fn write_file(path: String, contents: String) -> Result<(), String> {
    // Create parent directories if they don't exist
    if let Some(parent) = Path::new(&path).parent() {
        tokio::fs::create_dir_all(parent)
            .await
            .map_err(|e| format!("Failed to create directories: {}", e))?;
    }

    tokio::fs::write(&path, &contents)
        .await
        .map_err(|e| format!("Failed to write file {}: {}", path, e))
}

#[tauri::command]
pub async fn list_directory(path: String) -> Result<Vec<FileEntry>, String> {
    let mut entries = Vec::new();
    let mut dir = tokio::fs::read_dir(&path)
        .await
        .map_err(|e| format!("Failed to read directory {}: {}", path, e))?;

    while let Some(entry) = dir
        .next_entry()
        .await
        .map_err(|e| format!("Failed to read entry: {}", e))?
    {
        let file_name = entry.file_name().to_string_lossy().to_string();

        // Skip hidden files (dotfiles)
        if file_name.starts_with('.') {
            continue;
        }

        let metadata = entry
            .metadata()
            .await
            .map_err(|e| format!("Failed to read metadata: {}", e))?;

        entries.push(FileEntry {
            name: file_name,
            path: entry.path().to_string_lossy().to_string(),
            is_dir: metadata.is_dir(),
            size: metadata.len(),
        });
    }

    // Sort: directories first, then files alphabetically
    entries.sort_by(|a, b| {
        if a.is_dir == b.is_dir {
            a.name.to_lowercase().cmp(&b.name.to_lowercase())
        } else if a.is_dir {
            std::cmp::Ordering::Less
        } else {
            std::cmp::Ordering::Greater
        }
    });

    Ok(entries)
}

#[tauri::command]
pub async fn watch_directory(path: String, app_handle: AppHandle) -> Result<(), String> {
    use notify::{Event, RecursiveMode, Watcher};
    use std::sync::mpsc;

    let (tx, rx) = mpsc::channel::<notify::Result<Event>>();

    let mut watcher = notify::recommended_watcher(tx)
        .map_err(|e| format!("Failed to create watcher: {}", e))?;

    watcher
        .watch(Path::new(&path), RecursiveMode::Recursive)
        .map_err(|e| format!("Failed to watch directory: {}", e))?;

    // Spawn a task to handle events
    tokio::spawn(async move {
        while let Ok(event) = rx.recv() {
            match event {
                Ok(event) => {
                    let _ = app_handle.emit(
                        "fs://change",
                        serde_json::json!({
                            "kind": format!("{:?}", event.kind),
                            "paths": event.paths.iter().map(|p| p.to_string_lossy().to_string()).collect::<Vec<_>>()
                        }),
                    );
                }
                Err(e) => {
                    eprintln!("Watch error: {:?}", e);
                }
            }
        }
    });

    // Keep watcher alive by leaking it (for MVP)
    std::mem::forget(watcher);

    Ok(())
}

const IGNORE_DIRS: &[&str] = &[
    "node_modules",
    "target",
    ".git",
    "dist",
    ".next",
    "__pycache__",
    ".DS_Store",
];

fn should_skip_dir(name: &str) -> bool {
    name.starts_with('.') || IGNORE_DIRS.contains(&name)
}

#[tauri::command]
pub async fn search_files(
    workspace_path: String,
    query: String,
    max_results: Option<usize>,
) -> Result<Vec<FileEntry>, String> {
    let max = max_results.unwrap_or(50);
    let query_lower = query.to_lowercase();
    let mut results = Vec::new();

    let mut dirs_to_visit = vec![workspace_path.clone()];

    while let Some(dir_path) = dirs_to_visit.pop() {
        let mut dir = match tokio::fs::read_dir(&dir_path).await {
            Ok(d) => d,
            Err(_) => continue,
        };

        while let Some(entry) = dir
            .next_entry()
            .await
            .map_err(|e| format!("Failed to read entry: {}", e))?
        {
            if results.len() >= max {
                return Ok(results);
            }

            let file_name = entry.file_name().to_string_lossy().to_string();

            if should_skip_dir(&file_name) {
                continue;
            }

            let metadata = match entry.metadata().await {
                Ok(m) => m,
                Err(_) => continue,
            };

            let is_dir = metadata.is_dir();

            if is_dir {
                dirs_to_visit.push(entry.path().to_string_lossy().to_string());
            }

            if file_name.to_lowercase().contains(&query_lower) {
                results.push(FileEntry {
                    name: file_name,
                    path: entry.path().to_string_lossy().to_string(),
                    is_dir,
                    size: metadata.len(),
                });
            }
        }
    }

    Ok(results)
}

#[tauri::command]
pub async fn search_content(
    workspace_path: String,
    query: String,
    max_results: Option<usize>,
) -> Result<Vec<SearchResult>, String> {
    let max = max_results.unwrap_or(100);
    let query_lower = query.to_lowercase();
    let mut results = Vec::new();

    let mut dirs_to_visit = vec![workspace_path.clone()];

    while let Some(dir_path) = dirs_to_visit.pop() {
        let mut dir = match tokio::fs::read_dir(&dir_path).await {
            Ok(d) => d,
            Err(_) => continue,
        };

        while let Some(entry) = dir
            .next_entry()
            .await
            .map_err(|e| format!("Failed to read entry: {}", e))?
        {
            if results.len() >= max {
                return Ok(results);
            }

            let file_name = entry.file_name().to_string_lossy().to_string();

            if should_skip_dir(&file_name) {
                continue;
            }

            let metadata = match entry.metadata().await {
                Ok(m) => m,
                Err(_) => continue,
            };

            if metadata.is_dir() {
                dirs_to_visit.push(entry.path().to_string_lossy().to_string());
                continue;
            }

            // Skip large files
            if metadata.len() > 1_000_000 {
                continue;
            }

            // Skip binary-like extensions
            let ext = file_name.split('.').last().unwrap_or("");
            if matches!(
                ext,
                "png" | "jpg" | "jpeg" | "gif" | "ico" | "svg" | "woff" | "woff2"
                    | "ttf" | "eot" | "mp3" | "mp4" | "avi" | "mov" | "zip" | "tar"
                    | "gz" | "exe" | "dll" | "so" | "dylib" | "bin" | "pdf"
                    | "lock" | "wasm"
            ) {
                continue;
            }

            let content = match tokio::fs::read_to_string(entry.path()).await {
                Ok(c) => c,
                Err(_) => continue,
            };

            let file_path = entry.path().to_string_lossy().to_string();

            for (line_idx, line) in content.lines().enumerate() {
                if results.len() >= max {
                    return Ok(results);
                }
                if line.to_lowercase().contains(&query_lower) {
                    results.push(SearchResult {
                        path: file_path.clone(),
                        name: file_name.clone(),
                        line_number: (line_idx + 1) as u32,
                        line_text: line.trim().to_string(),
                    });
                }
            }
        }
    }

    Ok(results)
}
