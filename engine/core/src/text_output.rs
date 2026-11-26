use crate::vector_output::VectorOutputError;

/// Text is Latin-1 before newline expansion. `drain` models a stream endl,
/// not a general end-of-line policy. Consumer failures stop serialization.
pub trait TextOutput {
    fn write(&mut self, text: &str, drain: bool) -> Result<(), VectorOutputError>;
    fn progress(&mut self, _percent: i32) -> Result<(), VectorOutputError> { Ok(()) }
}

pub(crate) fn collect_text(serialize: impl FnOnce(&mut dyn TextOutput) -> Result<(), VectorOutputError>) -> Result<String, VectorOutputError> {
    struct Collector(String);
    impl TextOutput for Collector {
        fn write(&mut self, text: &str, _: bool) -> Result<(), VectorOutputError> {
            for part in text.split_inclusive('\n') {
                if let Some(line) = part.strip_suffix('\n') { self.0.push_str(line); self.0.push_str("\r\n"); }
                else { self.0.push_str(part); }
            } Ok(())
        }
    }
    let mut output = Collector(String::new()); serialize(&mut output)?; Ok(output.0)
}
