//! Double-double arithmetic: an unevaluated sum `hi + lo` with about 106 significant bits.

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct DoubleDouble { pub hi: f64, pub lo: f64 }

fn two_sum(a: f64, b: f64) -> DoubleDouble {
    let s = a + b;
    let v = s - a;
    DoubleDouble { hi: s, lo: (a - (s - v)) + (b - v) }
}

fn quick_two_sum(a: f64, b: f64) -> DoubleDouble {
    let s = a + b;
    DoubleDouble { hi: s, lo: b - (s - a) }
}

// Veltkamp split instead of `mul_add`: wasm has no fused multiply-add instruction.
fn split(a: f64) -> (f64, f64) {
    let t = 134_217_729.0 * a;
    let hi = t - (t - a);
    (hi, a - hi)
}

fn two_product(a: f64, b: f64) -> DoubleDouble {
    let p = a * b;
    let (ah, al) = split(a);
    let (bh, bl) = split(b);
    DoubleDouble { hi: p, lo: ((ah * bh - p) + ah * bl + al * bh) + al * bl }
}

impl DoubleDouble {
    pub const fn new(value: f64) -> Self { DoubleDouble { hi: value, lo: 0.0 } }

    pub fn neg(self) -> Self { DoubleDouble { hi: -self.hi, lo: -self.lo } }

    pub fn add(self, other: Self) -> Self {
        let s = two_sum(self.hi, other.hi);
        let t = two_sum(self.lo, other.lo);
        let s = quick_two_sum(s.hi, s.lo + t.hi);
        quick_two_sum(s.hi, s.lo + t.lo)
    }

    pub fn sub(self, other: Self) -> Self { self.add(other.neg()) }

    pub fn add_f64(self, other: f64) -> Self {
        let s = two_sum(self.hi, other);
        quick_two_sum(s.hi, s.lo + self.lo)
    }

    pub fn mul(self, other: Self) -> Self {
        let p = two_product(self.hi, other.hi);
        quick_two_sum(p.hi, p.lo + (self.hi * other.lo + self.lo * other.hi))
    }

    pub fn mul_f64(self, other: f64) -> Self {
        let p = two_product(self.hi, other);
        quick_two_sum(p.hi, p.lo + self.lo * other)
    }

    pub fn div(self, other: Self) -> Self {
        let q1 = self.hi / other.hi;
        let r = self.sub(other.mul_f64(q1));
        let q2 = r.hi / other.hi;
        let r = r.sub(other.mul_f64(q2));
        let q3 = r.hi / other.hi;
        quick_two_sum(q1, q2).add_f64(q3)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn products_and_quotients_keep_the_low_word() {
        let third = DoubleDouble::new(1.0).div(DoubleDouble::new(3.0));
        let back = third.mul_f64(3.0).sub(DoubleDouble::new(1.0));
        assert!(back.hi.abs() < 1e-31, "{back:?}");
        let p = two_product(1.0 + f64::EPSILON, 1.0 + f64::EPSILON);
        assert_eq!(p.hi, 1.0 + 2.0 * f64::EPSILON);
        assert_eq!(p.lo, f64::EPSILON * f64::EPSILON);
    }
}
