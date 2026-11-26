//! Flattens uneven paper under drawings so palette colors go to the strokes, not to paper tone.

const BLOCKS_ON_LONG_SIDE: usize = 64;
const PAPER_PERCENTILE: f64 = 0.75;
const PAPER_RESIDUAL: f64 = 0.06;
const MIN_PAPER_SHARE: f64 = 0.6;
const MIN_PAPER_GRAIN: f64 = 0.006;
const MIN_PAPER_LIGHTNESS: f64 = 0.45;
const MIN_RELATIVE_LIGHTNESS: f64 = 0.75;
const MAX_HUE_SHIFT: f64 = 0.05;
const MAX_DARK_BLOCKS: f64 = 0.05;
const MAX_HUE_BLOCKS: f64 = 0.1;
const SNAP_START: f64 = 0.04;
const SNAP_END: f64 = 0.1;
const SNAP_START_GRAINS: f64 = 2.5;
const SNAP_END_GRAINS: f64 = 5.0;
const INK_PERCENTILE: f64 = 0.99;
const INK_TARGET: f64 = 0.6;
const MAX_INK_GAIN: f64 = 3.0;

#[derive(Debug, Clone)]
pub struct PaperMeasure {
    pub paper_share: f64,
    pub grain: f64,
    pub lightness: f64,
    pub dark_blocks: f64,
    pub hue_blocks: f64,
}

impl PaperMeasure {
    pub fn is_paper(&self) -> bool {
        self.paper_share >= MIN_PAPER_SHARE && self.grain >= MIN_PAPER_GRAIN && self.lightness >= MIN_PAPER_LIGHTNESS
            && self.dark_blocks <= MAX_DARK_BLOCKS && self.hue_blocks <= MAX_HUE_BLOCKS
    }
}

struct Background { grid: Vec<[f64; 3]>, columns: usize, rows: usize, size: usize }

fn lightness(c: [f64; 3]) -> f64 { 0.114 * c[0] + 0.587 * c[1] + 0.299 * c[2] }

fn chroma(c: [f64; 3]) -> [f64; 2] {
    let sum = (c[0] + c[1] + c[2]).max(1e-6);
    [c[0] / sum, c[2] / sum]
}

fn percentile(mut values: Vec<f64>, share: f64) -> f64 {
    values.sort_by(f64::total_cmp);
    values[((values.len() - 1) as f64 * share) as usize]
}

fn median(values: Vec<f64>) -> f64 { percentile(values, 0.5) }

impl Background {
    fn estimate(width: usize, height: usize, bgra: &[u8]) -> Self {
        let size = width.max(height).div_ceil(BLOCKS_ON_LONG_SIDE).max(4);
        let (columns, rows) = (width.div_ceil(size), height.div_ceil(size));
        let mut raw = vec![[0.0; 3]; columns * rows];
        for row in 0..rows {
            for column in 0..columns {
                let mut histograms = [[0u32; 256]; 3];
                let mut count = 0;
                for y in row * size..((row + 1) * size).min(height) {
                    for x in column * size..((column + 1) * size).min(width) {
                        for c in 0..3 { histograms[c][bgra[(y * width + x) * 4 + c] as usize] += 1; }
                        count += 1;
                    }
                }
                let rank = (count as f64 * PAPER_PERCENTILE) as u32;
                for c in 0..3 {
                    let mut seen = 0;
                    let value = (0..256).find(|&v| { seen += histograms[c][v]; seen > rank }).unwrap_or(255);
                    raw[row * columns + column][c] = value as f64 / 255.0;
                }
            }
        }
        let neighbors = |grid: &[[f64; 3]], column: usize, row: usize| {
            let (c0, c1) = (column.saturating_sub(1), (column + 1).min(columns - 1));
            let (r0, r1) = (row.saturating_sub(1), (row + 1).min(rows - 1));
            (r0..=r1).flat_map(move |r| (c0..=c1).map(move |c| r * columns + c)).map(|i| grid[i]).collect::<Vec<_>>()
        };
        let mut grid: Vec<[f64; 3]> = (0..rows * columns).map(|i| {
            let mut around = neighbors(&raw, i % columns, i / columns);
            around.sort_by(|a, b| lightness(*a).total_cmp(&lightness(*b)));
            around[around.len() / 2]
        }).collect();
        for _ in 0..2 {
            grid = (0..rows * columns).map(|i| {
                let around = neighbors(&grid, i % columns, i / columns);
                let n = around.len() as f64;
                around.into_iter().fold([0.0; 3], |a, b| [a[0] + b[0] / n, a[1] + b[1] / n, a[2] + b[2] / n])
            }).collect();
        }
        Background { grid, columns, rows, size }
    }

    fn at(&self, x: usize, y: usize) -> [f64; 3] {
        let gx = ((x as f64 + 0.5) / self.size as f64 - 0.5).clamp(0.0, (self.columns - 1) as f64);
        let gy = ((y as f64 + 0.5) / self.size as f64 - 0.5).clamp(0.0, (self.rows - 1) as f64);
        let (x0, y0) = (gx as usize, gy as usize);
        let (x1, y1) = ((x0 + 1).min(self.columns - 1), (y0 + 1).min(self.rows - 1));
        let (fx, fy) = (gx - x0 as f64, gy - y0 as f64);
        let g = |c: usize, r: usize| self.grid[r * self.columns + c];
        let (a, b, c, d) = (g(x0, y0), g(x1, y0), g(x0, y1), g(x1, y1));
        std::array::from_fn(|k| (a[k] * (1.0 - fx) + b[k] * fx) * (1.0 - fy) + (c[k] * (1.0 - fx) + d[k] * fx) * fy)
    }

    fn paper(&self) -> [f64; 3] {
        std::array::from_fn(|k| median(self.grid.iter().map(|c| c[k]).collect()))
    }
}

fn pixel(bgra: &[u8], index: usize) -> [f64; 3] {
    std::array::from_fn(|c| bgra[index * 4 + c] as f64 / 255.0)
}

fn measure_with(width: usize, height: usize, bgra: &[u8], background: &Background) -> PaperMeasure {
    let paper = background.paper();
    let (paper_lightness, paper_chroma) = (lightness(paper), chroma(paper));
    let blocks = background.grid.len() as f64;
    let dark_blocks = background.grid.iter().filter(|&&c| lightness(c) < MIN_RELATIVE_LIGHTNESS * paper_lightness).count() as f64 / blocks;
    let hue_blocks = background.grid.iter().filter(|&&c| {
        let h = chroma(c);
        (h[0] - paper_chroma[0]).abs().max((h[1] - paper_chroma[1]).abs()) > MAX_HUE_SHIFT
    }).count() as f64 / blocks;
    let (mut paper_pixels, mut sum, mut squares) = (0usize, 0.0, 0.0);
    for y in 0..height {
        for x in 0..width {
            let residual = 1.0 - lightness(pixel(bgra, y * width + x)) / lightness(background.at(x, y)).max(1e-6);
            if residual.abs() < PAPER_RESIDUAL { paper_pixels += 1; sum += residual; squares += residual * residual; }
        }
    }
    let n = paper_pixels.max(1) as f64;
    PaperMeasure {
        paper_share: paper_pixels as f64 / (width * height) as f64,
        grain: (squares / n - (sum / n).powi(2)).max(0.0).sqrt(),
        lightness: paper_lightness,
        dark_blocks,
        hue_blocks,
    }
}

fn opaque_raster(width: usize, height: usize, bgra: &[u8]) -> bool {
    width >= 16 && height >= 16 && bgra.len() == width * height * 4 && bgra.chunks_exact(4).all(|p| p[3] == 255)
}

pub fn measure_paper(width: usize, height: usize, bgra: &[u8]) -> Option<PaperMeasure> {
    opaque_raster(width, height, bgra).then(|| measure_with(width, height, bgra, &Background::estimate(width, height, bgra)))
}

/// Returns whether the raster was a drawing on paper and was flattened.
pub fn flatten_paper(width: usize, height: usize, bgra: &mut [u8]) -> bool {
    if !opaque_raster(width, height, bgra) { return false; }
    let background = Background::estimate(width, height, bgra);
    let measure = measure_with(width, height, bgra, &background);
    if !measure.is_paper() { return false; }
    let (snap_start, snap_end) = (SNAP_START.max(SNAP_START_GRAINS * measure.grain), SNAP_END.max(SNAP_END_GRAINS * measure.grain));
    let paper = background.paper();
    let darkness: Vec<f64> = (0..width * height).map(|index| {
        1.0 - lightness(pixel(bgra, index)) / lightness(background.at(index % width, index / width)).max(1e-6)
    }).collect();
    let ink = percentile(darkness.clone(), INK_PERCENTILE).max(1e-6);
    let gain = (INK_TARGET / ink).clamp(1.0, MAX_INK_GAIN);
    for y in 0..height {
        for x in 0..width {
            let index = y * width + x;
            let (local, value) = (background.at(x, y), pixel(bgra, index));
            let weight = ((darkness[index] - snap_start) / (snap_end - snap_start)).clamp(0.0, 1.0);
            for c in 0..3 {
                let flat = (1.0 - gain * (1.0 - value[c] / local[c].max(1e-6))).max(0.0) * paper[c];
                bgra[index * 4 + c] = ((paper[c] + weight * (flat - paper[c])) * 255.0).round().clamp(0.0, 255.0) as u8;
            }
        }
    }
    true
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sketch(width: usize, height: usize, digital: bool, stroke: f64) -> Vec<u8> {
        (0..width * height).flat_map(|p| {
            let (x, y) = (p % width, p / width);
            let grain = if digital { 0.0 } else { ((x * 7919 + y * 104729) % 13) as f64 - 6.0 };
            let paper = 230.0 - 50.0 * x as f64 / width as f64 + grain;
            let v = if x % 40 == 20 { paper - stroke } else { paper };
            [v as u8, v as u8, v as u8, 255]
        }).collect()
    }

    #[test]
    fn uneven_paper_becomes_flat_and_keeps_strokes() {
        let mut bgra = sketch(256, 256, false, 60.0);
        assert!(flatten_paper(256, 256, &mut bgra));
        let at = |x: usize| bgra[(128 * 256 + x) * 4];
        assert!((at(5) as i32 - at(250) as i32).abs() <= 2, "paper stayed uneven: {} {}", at(5), at(250));
        assert!(at(20) + 30 < at(30) && at(220) + 30 < at(230), "strokes lost");
    }

    #[test]
    fn flat_digital_art_is_left_alone() {
        let mut bgra = sketch(256, 256, true, 60.0);
        let before = bgra.clone();
        assert!(!flatten_paper(256, 256, &mut bgra));
        assert_eq!(bgra, before);
    }

    #[test]
    fn faint_strokes_get_darker() {
        let before = sketch(256, 256, false, 25.0);
        let mut bgra = before.clone();
        assert!(flatten_paper(256, 256, &mut bgra));
        let darkness = |raster: &[u8], x: usize| raster[(128 * 256 + x + 10) * 4] as i32 - raster[(128 * 256 + x) * 4] as i32;
        assert!(darkness(&bgra, 20) > 2 * darkness(&before, 20), "faint stroke stayed faint");
    }
}
