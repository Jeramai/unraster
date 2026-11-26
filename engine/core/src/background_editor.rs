//! Logical background visibility and undo/redo histories.
#[derive(Debug,Clone,PartialEq,Eq,serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BackgroundSnapshot {pub count:usize,pub active:bool,pub tool:String,pub hidden_regions:Vec<usize>,pub undo:Vec<usize>,pub redo:Vec<usize>}
#[derive(Debug,Clone)]
pub struct BackgroundEditor {hidden:Vec<bool>,undo:Vec<usize>,redo:Vec<usize>,active:bool,tool:String}
impl Default for BackgroundEditor {fn default()->Self{Self{hidden:Vec::new(),undo:Vec::new(),redo:Vec::new(),active:false,tool:"pan".into()}}}
impl BackgroundEditor {
    pub fn snapshot(&self)->BackgroundSnapshot{BackgroundSnapshot{count:self.hidden.len(),active:self.active,tool:self.tool.clone(),hidden_regions:self.hidden.iter().enumerate().filter(|(_,hidden)|**hidden).map(|(i,_)|i).collect(),undo:self.undo.clone(),redo:self.redo.clone()}}
    pub fn finish(&mut self)->BackgroundSnapshot{self.active=false;self.tool="pan".into();self.snapshot()}
    fn clear(&mut self,count:usize){self.hidden=vec![false;count];self.redo=std::mem::take(&mut self.undo);}
    pub fn accept_vectors(&mut self,count:usize){self.clear(count);}
    pub fn revert(&mut self)->BackgroundSnapshot{self.clear(self.hidden.len());self.snapshot()}
}
