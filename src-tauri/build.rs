fn main() {
    // Listing the commands makes them need a permission, so the payment window cannot call them.
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(
        tauri_build::AppManifest::new().commands(&["session_load", "session_save"]),
    ))
    .expect("could not prepare the build");
}
