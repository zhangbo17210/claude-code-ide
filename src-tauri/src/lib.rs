mod claude;
mod commands;
mod state;

use state::{AppState, TerminalState};
use std::sync::Arc;
use tauri::Manager;
use tauri::window::Color;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app_state = Arc::new(AppState::new());
    let terminal_state = Arc::new(TerminalState::new());

    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .manage(app_state)
        .manage(terminal_state)
        .setup(|app| {
            let window = app.get_webview_window("main").unwrap();
            window
                .set_title_bar_style(tauri::TitleBarStyle::Transparent)
                .unwrap();
            window
                .set_background_color(Some(Color(10, 10, 10, 255)))
                .unwrap();
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::claude::claude_send_message,
            commands::claude::claude_send_message_stream,
            commands::claude::claude_abort,
            commands::claude::claude_get_status,
            commands::fs::read_file,
            commands::fs::write_file,
            commands::fs::list_directory,
            commands::fs::watch_directory,
            commands::fs::search_files,
            commands::fs::search_content,
            commands::git::git_status,
            commands::git::git_diff,
            commands::git::git_log,
            commands::git::git_commit,
            commands::git::git_stage,
            commands::git::git_unstage,
            commands::git::git_discard,
            commands::git::git_push,
            commands::git::git_pull,
            commands::git::git_branches,
            commands::git::git_checkout,
            commands::git::git_create_branch,
            commands::terminal::terminal_spawn,
            commands::terminal::terminal_write,
            commands::terminal::terminal_resize,
            commands::terminal::terminal_kill,
            commands::terminal::terminal_kill_all,
            commands::window::set_window_bg,
            commands::workspace::open_workspace,
            commands::workspace::get_workspace_info,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
