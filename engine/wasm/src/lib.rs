use unraster_core::dxf::{DxfCurveMode, export_dxf};
use unraster_core::eps::{EpsOptions, export_eps};
use unraster_core::export_options::Layout;
use unraster_core::image_document::{DocumentProgress, DocumentSnapshot, ImageDocument};
use unraster_core::image_input::{decode_image, resolve_image_filename};
use unraster_core::paper::flatten_paper;
use unraster_core::CoreSession;
use unraster_core::vector_output::VectorOutputInput;
use serde_json::json;
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub struct Vectorized {
    width: u32,
    height: u32,
    files: Vec<(&'static str, Vec<u8>)>,
}

#[wasm_bindgen]
impl Vectorized {
    #[wasm_bindgen(getter)]
    pub fn width(&self) -> u32 { self.width }
    #[wasm_bindgen(getter)]
    pub fn height(&self) -> u32 { self.height }
    pub fn take(&mut self, format: &str) -> Option<Vec<u8>> {
        let index = self.files.iter().position(|(name, _)| *name == format)?;
        Some(self.files.swap_remove(index).1)
    }
}

/// The C `ctime` layout for EPS headers.
fn creation_date() -> String {
    const DAYS: [&str; 7] = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const MONTHS: [&str; 12] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    let now = js_sys::Date::new_0();
    format!(
        "{} {} {:2} {:02}:{:02}:{:02} {}",
        DAYS[now.get_day() as usize], MONTHS[now.get_month() as usize], now.get_date(),
        now.get_hours(), now.get_minutes(), now.get_seconds(), now.get_full_year()
    )
}

fn failed(error: impl ToString) -> JsError { JsError::new(&error.to_string()) }

/// Errors carry `unsupported_image` as the message when the bytes do not decode.
#[wasm_bindgen]
pub fn vectorize(encoded: &[u8], filename: &str, on_progress: &js_sys::Function) -> Result<Vectorized, JsError> {
    let metadata = resolve_image_filename(filename);
    let mut decoded = decode_image(encoded).map_err(|_| JsError::new("unsupported_image"))?;
    flatten_paper(decoded.width, decoded.height, &mut decoded.bgra);
    let mut document = ImageDocument::new(CoreSession::default());
    document
        .set_source(decoded.width, decoded.height, &decoded.bgra, decoded.has_alpha, metadata.shadow_control as f64)
        .map_err(|_| JsError::new("unsupported_image"))?;
    drop(decoded);
    document.shrink_source();

    let mut observer = |event: &DocumentProgress, _: &DocumentSnapshot| {
        let _ = on_progress.call2(&JsValue::NULL, &JsValue::from_str(event.stage), &JsValue::from(event.percent));
        Ok(())
    };
    document
        .run_automatic_with_observers(&json!({ "extension": metadata.extension }), Some(&mut observer), None)
        .map_err(failed)?;

    let geometry = document.presentation_geometry().ok_or_else(|| failed("no fitted geometry"))?.into_owned();
    let hidden: Vec<i64> = document.background_state().hidden_regions.iter().map(|&region| region as i64).collect();
    let palette = document.presentation_palette();
    let state = document.state();
    let (width, height) = (state.source.width as i64, state.source.height as i64);

    let mut vector = VectorOutputInput::new(&geometry, width, height);
    vector.layout = Layout::GroupedCutouts;
    vector.hidden_regions = &hidden;
    let eps = EpsOptions { compact: false, creation_date: creation_date() };

    let files = vec![
        ("svg", unraster_core::svg::export_svg(&vector).map_err(failed)?.into_bytes()),
        ("pdf", unraster_core::pdf::export_pdf(&vector).map_err(failed)?),
        ("eps", export_eps(&vector, &eps).map_err(failed)?.into_bytes()),
        ("dxf", export_dxf(&vector, &palette, DxfCurveMode::Splines).map_err(failed)?.into_bytes()),
    ];
    Ok(Vectorized { width: width as u32, height: height as u32, files })
}
