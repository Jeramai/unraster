//! Moves palette colors that cover mostly thin strokes from their blended mean to the stroke core.

/// A color whose pixels are at least this interior keeps its clustered value.
const SOLID_INTERIOR_SHARE: f64 = 0.5;

fn distance(bgra: &[u8], pixel: usize, palette: &[f32], color: usize) -> f64 {
    (0..4).map(|c| {
        let d = bgra[pixel * 4 + c] as f64 / 255.0 - palette[color * 4 + c] as f64;
        d * d
    }).sum()
}

pub fn refine_thin_palette(width: usize, height: usize, bgra: &[u8], palette: &[f32]) -> Vec<f32> {
    let colors = palette.len() / 4;
    let mut refined = palette.to_vec();
    if colors < 2 || width * height * 4 != bgra.len() { return refined; }
    let labels: Vec<usize> = (0..width * height).map(|pixel| {
        (0..colors).min_by(|&a, &b| distance(bgra, pixel, palette, a).total_cmp(&distance(bgra, pixel, palette, b))).unwrap()
    }).collect();
    let mut counts = vec![0usize; colors];
    let mut interior = vec![0usize; colors];
    for y in 0..height {
        for x in 0..width {
            let label = labels[y * width + x];
            counts[label] += 1;
            let same = (-1i64..=1).all(|dy| (-1i64..=1).all(|dx| {
                let (column, row) = (x as i64 + dx, y as i64 + dy);
                column < 0 || row < 0 || column >= width as i64 || row >= height as i64
                    || labels[row as usize * width + column as usize] == label
            }));
            if same { interior[label] += 1; }
        }
    }
    for color in 0..colors {
        if counts[color] == 0 || interior[color] as f64 >= SOLID_INTERIOR_SHARE * counts[color] as f64 { continue; }
        let mut ranked: Vec<(f64, usize)> = (0..width * height).filter(|&pixel| labels[pixel] == color).map(|pixel| {
            let other = (0..colors).filter(|&o| o != color).map(|o| distance(bgra, pixel, palette, o)).fold(f64::INFINITY, f64::min);
            (other, pixel)
        }).collect();
        ranked.sort_by(|a, b| b.0.total_cmp(&a.0).then(a.1.cmp(&b.1)));
        let core = &ranked[..ranked.len().div_ceil(4)];
        for c in 0..4 {
            let mut values: Vec<u8> = core.iter().map(|&(_, pixel)| bgra[pixel * 4 + c]).collect();
            values.sort_unstable();
            refined[color * 4 + c] = values[values.len() / 2] as f32 / 255.0;
        }
    }
    refined
}

#[cfg(test)]
mod tests {
    use super::*;

    fn raster(width: usize, height: usize, ink: impl Fn(usize, usize) -> Option<u8>) -> Vec<u8> {
        (0..width * height).flat_map(|p| { let v = ink(p % width, p / width).unwrap_or(255); [v, v, v, 255] }).collect()
    }

    #[test]
    fn a_thin_antialiased_stroke_takes_its_core_color() {
        let bgra = raster(32, 32, |x, _| match x { 15 => Some(0), 14 | 16 => Some(170), _ => None });
        let blended = [0.45, 0.45, 0.45, 1.0, 1.0, 1.0, 1.0, 1.0];
        let refined = refine_thin_palette(32, 32, &bgra, &blended);
        assert!(refined[0] < 0.05, "ink stayed light: {refined:?}");
        assert_eq!(&refined[4..], &blended[4..]);
    }

    #[test]
    fn solid_areas_keep_their_clustered_color() {
        let bgra = raster(32, 32, |x, _| (x < 16).then_some(20));
        let palette = [0.1, 0.1, 0.1, 1.0, 0.98, 0.98, 0.98, 1.0];
        assert_eq!(refine_thin_palette(32, 32, &bgra, &palette), palette.to_vec());
    }
}
