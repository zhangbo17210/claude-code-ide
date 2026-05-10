use std::process::Stdio;
use tokio::process::{Child, Command};

pub struct ClaudeProcess {
    child: Option<Child>,
}

impl ClaudeProcess {
    pub fn new() -> Self {
        Self { child: None }
    }

    pub fn spawn(
        &mut self,
        message: &str,
        workspace_path: &str,
        session_id: Option<&str>,
        stream: bool,
    ) -> Result<(), String> {
        let mut cmd = Command::new("claude");

        cmd.arg("-p")
            .arg(message)
            .current_dir(workspace_path)
            .stdout(Stdio::piped())
            .stderr(Stdio::piped());

        if stream {
            cmd.arg("--output-format")
                .arg("stream-json")
                .arg("--verbose");
        } else {
            cmd.arg("--output-format").arg("json");
        }

        cmd.arg("--bare").arg("--dangerously-skip-permissions");

        if let Some(sid) = session_id {
            cmd.arg("--resume").arg(sid);
        }

        let child = cmd
            .spawn()
            .map_err(|e| format!("Failed to spawn claude process: {}", e))?;

        self.child = Some(child);
        Ok(())
    }

    pub fn take_child(&mut self) -> Option<Child> {
        self.child.take()
    }

    pub async fn kill(&mut self) -> Result<(), String> {
        if let Some(mut child) = self.child.take() {
            child
                .kill()
                .await
                .map_err(|e| format!("Failed to kill process: {}", e))?;
        }
        Ok(())
    }

    pub fn take_stdout(&mut self) -> Option<tokio::process::ChildStdout> {
        self.child.as_mut().and_then(|c| c.stdout.take())
    }

    pub fn take_stderr(&mut self) -> Option<tokio::process::ChildStderr> {
        self.child.as_mut().and_then(|c| c.stderr.take())
    }

    pub async fn wait(&mut self) -> Result<std::process::ExitStatus, String> {
        if let Some(mut child) = self.child.take() {
            child
                .wait()
                .await
                .map_err(|e| format!("Failed to wait for process: {}", e))
        } else {
            Err("No process running".to_string())
        }
    }
}
