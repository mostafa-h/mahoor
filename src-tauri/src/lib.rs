//! The desktop shell. The screens are the Next.js build; this part keeps the
//! sign-in in the operating system's keychain and makes the server requests.

/// Windows Credential Manager, macOS Keychain, or the Secret Service on Linux.
#[cfg(desktop)]
mod vault {
    use keyring::{Entry, Error};

    fn entry(service: &str) -> Result<Entry, String> {
        Entry::new(service, "session").map_err(|e| e.to_string())
    }

    pub fn load(service: &str) -> Result<Option<String>, String> {
        match entry(service)?.get_secret() {
            Ok(bytes) => String::from_utf8(bytes).map(Some).map_err(|e| e.to_string()),
            Err(Error::NoEntry) => Ok(None),
            Err(e) => Err(e.to_string()),
        }
    }

    pub fn save(service: &str, value: Option<String>) -> Result<(), String> {
        let entry = entry(service)?;
        let result = match value {
            Some(v) => entry.set_secret(v.as_bytes()),
            None => entry.delete_credential(),
        };
        match result {
            Ok(()) | Err(Error::NoEntry) => Ok(()),
            Err(e) => Err(e.to_string()),
        }
    }
}

/// Phones have no vault here yet: the sign-in then lasts until the app closes.
#[cfg(mobile)]
mod vault {
    pub fn load(_: &str) -> Result<Option<String>, String> {
        Ok(None)
    }
    pub fn save(_: &str, _: Option<String>) -> Result<(), String> {
        Err("no secure storage on this device".into())
    }
}

/// The keychain may ask the person for permission, so it must not run on the main thread.
async fn off_main<T: Send + 'static>(
    f: impl FnOnce() -> Result<T, String> + Send + 'static,
) -> Result<T, String> {
    tauri::async_runtime::spawn_blocking(f)
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn session_load(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let service = app.config().identifier.clone();
    off_main(move || vault::load(&service)).await
}

#[tauri::command]
async fn session_save(app: tauri::AppHandle, value: Option<String>) -> Result<(), String> {
    let service = app.config().identifier.clone();
    off_main(move || vault::save(&service, value)).await
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default();

    // Opening the app twice brings the first window forward, so two windows never edit one registration.
    #[cfg(desktop)]
    let builder = builder.plugin(tauri_plugin_single_instance::init(|app, _, _| {
        use tauri::Manager;
        if let Some(window) = app.get_webview_window("main") {
            let _ = window.unminimize();
            let _ = window.set_focus();
        }
    }));

    builder
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![session_load, session_save])
        .run(tauri::generate_context!())
        .expect("could not start Nexus ID");
}
