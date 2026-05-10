mod claude;
mod commands;
mod state;

use state::AppState;
use std::sync::Arc;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app_state = Arc::new(AppState::new());

    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_shell::init())
        .manage(app_state)
        .invoke_handler(tauri::generate_handler![
            commands::claude::claude_send_message,
            commands::claude::claude_send_message_stream,
            commands::claude::claude_abort,
            commands::claude::claude_get_status,
            commands::fs::read_file,
            commands::fs::write_file,
            commands::fs::list_directory,
            commands::fs::watch_directory,
            commands::workspace::open_workspace,
            commands::workspace::get_workspace_info,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
