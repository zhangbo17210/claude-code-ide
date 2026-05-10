use serde::{Deserialize, Serialize};
use serde_json::Value;

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(tag = "type")]
pub enum ClaudeStreamEvent {
    #[serde(rename = "system")]
    System {
        subtype: String,
        #[serde(default)]
        session_id: Option<String>,
        #[serde(flatten)]
        extra: Value,
    },
    #[serde(rename = "assistant")]
    Assistant {
        message: Value,
        #[serde(flatten)]
        extra: Value,
    },
    #[serde(rename = "user")]
    User {
        message: Value,
        #[serde(flatten)]
        extra: Value,
    },
    #[serde(rename = "result")]
    Result {
        subtype: String,
        result: Option<String>,
        session_id: Option<String>,
        #[serde(flatten)]
        extra: Value,
    },
    #[serde(rename = "stream_event")]
    StreamEvent {
        event: Value,
        #[serde(flatten)]
        extra: Value,
    },
    #[serde(other)]
    Unknown,
}

impl ClaudeStreamEvent {
    pub fn from_json(value: &Value) -> Option<Self> {
        serde_json::from_value(value.clone()).ok()
    }

    pub fn event_type(&self) -> &str {
        match self {
            ClaudeStreamEvent::System { .. } => "system",
            ClaudeStreamEvent::Assistant { .. } => "assistant",
            ClaudeStreamEvent::User { .. } => "user",
            ClaudeStreamEvent::Result { .. } => "result",
            ClaudeStreamEvent::StreamEvent { .. } => "stream_event",
            ClaudeStreamEvent::Unknown => "unknown",
        }
    }
}
