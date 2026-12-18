use std::process::{Child, Command};
use std::sync::Mutex;

use tauri::Manager;

const BACKEND_PORT: u16 = 8765;

struct BackendProcess(Mutex<Option<Child>>);

fn spawn_backend(app: &tauri::AppHandle) -> Result<Child, Box<dyn std::error::Error>> {
    let resource_dir = app.path().resource_dir()?;
    let exe_name = if cfg!(windows) { "mai-backend.exe" } else { "mai-backend" };
    let backend_exe = resource_dir.join("mai-backend").join(exe_name);

    log::info!("spawning backend sidecar at {:?}", backend_exe);

    let child = Command::new(backend_exe)
        .arg(BACKEND_PORT.to_string())
        .spawn()?;

    Ok(child)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            match spawn_backend(app.handle()) {
                Ok(child) => {
                    app.manage(BackendProcess(Mutex::new(Some(child))));
                }
                Err(e) => {
                    log::error!("failed to spawn backend sidecar: {e}");
                }
            }

            Ok(())
        })
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::Destroyed = event {
                if let Some(state) = window.app_handle().try_state::<BackendProcess>() {
                    if let Ok(mut guard) = state.0.lock() {
                        if let Some(mut child) = guard.take() {
                            let _ = child.kill();
                        }
                    }
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("error while building tauri application");
}
