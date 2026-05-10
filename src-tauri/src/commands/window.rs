use tauri::Manager;
use tauri::window::Color;

#[tauri::command]
pub fn set_window_bg(app: tauri::AppHandle, r: u8, g: u8, b: u8) -> Result<(), String> {
    let window = app.get_webview_window("main")
        .ok_or("Main window not found")?;
    window.set_background_color(Some(Color(r, g, b, 255)))
        .map_err(|e| format!("Failed to set background: {}", e))
}
