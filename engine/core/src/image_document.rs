//! Document cache, live core and controller lifetimes.
use crate::{document_controls::*,palette::{CoreSession,PreparedPaletteAnalysis,AnalysisControls,AnalyzedPalette},image_resize::{OwnedImage,reduce_working_image},image_pipeline::{prepare_loaded_image,analyze_prepared_image,ImageState,AnalyzedImage},image_preparation::{composite_source_image,filter_prepared_image},settings::{resolve_parameters,NUMERIC_DATA},segmentation_state::{SegmentationState,SegmentationSnapshot},region_data::Raster,contours::{Geometry,ContourInput,extract_contours},contour_smoothing::{SmoothedContours,SmoothContourInput,smooth_contour_geometry},contour_fitting::{ContourFitter,FittedGeometry,FitterSnapshot,FittingParameters},vector_output::{OutputShapes,assemble_output_shapes},background_editor::{BackgroundEditor,BackgroundSnapshot}};
use serde_json::{Value,json};
use std::sync::{Arc,atomic::{AtomicBool,Ordering}};
/// Reserved callback control signal, equivalent to requesting cancellation at
/// the current checkpoint. Other observer errors propagate without setting it.
pub const CANCEL_TASK:&str="Document task was cancelled.";
fn observer_result<T>(cancel:&AtomicBool,result:Result<T,String>)->Result<T,String>{
    if result.as_ref().is_err_and(|error|error==CANCEL_TASK){cancel.store(true,Ordering::Relaxed)}
    result
}
#[derive(Clone,Debug)]
pub struct DocumentSource{pub width:usize,pub height:usize,pub bgra:Vec<u8>,pub has_alpha:bool,pub shadow_control:f64}
#[derive(Clone,Debug,Default)]
pub struct DocumentClassification{pub category:i32,pub quality:i32,pub palette_mode:i32,pub color_count:i32}
#[derive(Clone,Debug,Default)]
pub struct StageKeys{pub palette:String,pub reserved_c0:String,pub segmentation:String,pub segmentation_edits:String,pub smoothing:String,pub fitting:String}
#[derive(Clone,Debug)]
pub struct DocumentFitting{pub complete:bool,pub geometry:FittedGeometry,pub cubic_availability:Vec<u8>,pub output_chains:Option<OutputShapes>}
#[derive(Clone,Debug)]
pub struct DocumentSnapshot{pub loaded:OwnedImage,pub source:OwnedImage,pub working:OwnedImage,pub settings:DocumentSettings,pub classification:DocumentClassification,pub parameters:Value,pub stage_keys:StageKeys,pub completed:[u8;25],pub scores:[f32;25],pub palettes:Vec<Vec<f32>>,pub segmentation:Option<SegmentationSnapshot>,pub contours:Option<Geometry>,pub smoothing:Option<SmoothedContours>,pub fitting:Option<DocumentFitting>,pub processed:bool,pub status:u32,pub progress:i32,pub cancelled:bool,pub random_state:u32}
#[derive(Clone,Debug)]
pub struct DocumentProgress{pub stage:&'static str,pub phase:i32,pub substep:i32,pub counter:i32,pub fraction:f64,pub percent:i32,pub color_count:Option<usize>,pub iteration:Option<usize>}
pub type DocumentObserver<'a>=dyn FnMut(&DocumentProgress,&DocumentSnapshot)->Result<(),String>+'a;
#[derive(Clone,Debug)]
pub struct TaskResult{pub did_work:bool,pub settings:DocumentSettings,pub state:DocumentSnapshot,pub analysis:Option<AnalyzedImage>}
#[derive(Clone,Debug)]
pub struct AutomaticSelection{pub settings:DocumentSettings,pub palette_count:Option<usize>,pub recommended_background_mode:i32}
pub type DocumentStageObserver<'a>=dyn FnMut(&str,&TaskResult,&AutomaticSelection)->Result<(),String>+'a;
#[derive(Clone,Debug)]
pub struct AutomaticResult{pub settings:DocumentSettings,pub palette_count:Option<usize>,pub source_alpha_type:u8,pub recommended_background_mode:i32,pub state:DocumentSnapshot}
pub struct ImageDocument{session:CoreSession,state:DocumentSnapshot,candidates:Vec<Option<AnalyzedPalette>>,shadowing:bool,cluster_colors:bool,shadow_control:Option<i32>,source_alpha_type:Option<u8>,cancel:Arc<AtomicBool>,fitter:Option<ContourFitter>,region_identity:u64,fitter_identity:u64,region_palette:Option<Vec<f32>>,background:BackgroundEditor,automatic_premultiplied_colors:bool,segmentation_palette_premultiplied:bool,automatic_palettes:Vec<(i32,Vec<f32>)>}
impl ImageDocument{
    pub fn new(session:CoreSession)->Self{
        let mut parameters=NUMERIC_DATA["constructor"].clone();parameters["usePalette"]=json!(false);parameters["shadowing"]=json!(true);parameters["clusterColors"]=json!(true);
        let state=DocumentSnapshot{loaded:OwnedImage::default(),source:OwnedImage::default(),working:OwnedImage::default(),settings:DocumentSettings::default(),classification:DocumentClassification{category:-1,..Default::default()},parameters,stage_keys:StageKeys::default(),completed:[0;25],scores:[1e10;25],palettes:vec![Vec::new();25],segmentation:None,contours:None,smoothing:None,fitting:None,processed:false,status:0,progress:0,cancelled:false,random_state:session.random_state()};
        Self{session,state,candidates:vec![None;25],shadowing:true,cluster_colors:true,shadow_control:None,source_alpha_type:None,cancel:Arc::new(AtomicBool::new(false)),fitter:None,region_identity:0,fitter_identity:0,region_palette:None,background:BackgroundEditor::default(),automatic_premultiplied_colors:false,segmentation_palette_premultiplied:false,automatic_palettes:Vec::new()}
    }
    fn snapshot(&self)->DocumentSnapshot{self.refresh_snapshot(self.state.clone())}
    /// Stage observers can change shared cancellation or random state without
    /// changing the owned image data. Refresh those fields when reusing a snapshot.
    pub(crate) fn refresh_snapshot(&self,mut state:DocumentSnapshot)->DocumentSnapshot{state.random_state=self.session.random_state();state.cancelled=self.cancel.load(Ordering::Relaxed);state}
    /// Read-only exporter view; unlike snapshot this does not clone raster or geometry storage.
    pub fn state(&self)->&DocumentSnapshot{&self.state}
    /// Output projection for an unedited automatic trace. The numeric engine
    /// retains reference-compatible premultiplied colors internally; formats
    /// and the viewer consume straight RGB plus alpha.
    pub fn presentation_geometry(&self)->Option<std::borrow::Cow<'_, FittedGeometry>>{
        let geometry=&self.state.fitting.as_ref().filter(|f|f.complete)?.geometry;
        if !self.automatic_premultiplied_colors { return Some(std::borrow::Cow::Borrowed(geometry)); }
        let mut straight=geometry.clone();
        for region in &mut straight.regions {
            let alpha=region.bgra[3] as u32;
            for channel in &mut region.bgra[..3] {
                *channel=if alpha==0 {0} else {(((*channel as u32)*255+alpha/2)/alpha).min(255) as u8};
            }
        }
        Some(std::borrow::Cow::Owned(straight))
    }
    /// Match the output geometry's color space in serializers that name colors
    /// from the palette (notably DXF layer tables).
    pub fn presentation_palette(&self)->Vec<f32>{
        let palette=self.state.segmentation.as_ref().map_or(&[][..],|s|s.palette.as_slice());
        if self.automatic_palettes.is_empty()&&!self.segmentation_palette_premultiplied{return palette.to_vec();}
        // The mutable settings palette can differ from fitted edited regions.
        // DXF layer names must correspond to the exact colors it draws.
        let Some(geometry)=self.presentation_geometry() else{return palette.to_vec()};
        let mut seen=std::collections::HashSet::new();
        let mut output=Vec::new();
        for region in &geometry.regions{
            if seen.insert(region.bgra){output.extend(region.bgra.map(|byte|byte as f32/255.0));}
        }
        output
    }
    /// Remember a palette selected directly from engine analysis, independently
    /// of the current geometry. Call only for engine-produced colors.
    fn remember_generated_palette(&mut self,mode:i32,palette:&[f32]){
        if !self.automatic_palettes.iter().any(|(m,p)|*m==mode&&p==palette){
            self.automatic_palettes.push((mode,palette.to_vec()));
        }
    }
    fn reset(&mut self){let settings=self.state.settings.clone();let mut classification=self.state.classification.clone();classification.category=-1;let session=self.session.clone();let mut replacement=Self::new(session);replacement.state.settings=settings;replacement.state.classification=classification;std::mem::swap(&mut replacement.background,&mut self.background);replacement.background.revert();replacement.background.finish();replacement.cancel=self.cancel.clone();replacement.cancel.store(false,Ordering::Relaxed);*self=replacement}
    pub fn set_source(&mut self,width:usize,height:usize,bgra:&[u8],has_alpha:bool,shadow_control:f64)->Result<(),String>{let loaded=prepare_loaded_image(width,height,bgra,has_alpha)?;if !shadow_control.is_finite()||shadow_control.fract()!=0.0||shadow_control<i32::MIN as f64||shadow_control>i32::MAX as f64{return Err("Document source shadowControl must be an explicit signed int32 integer.".into())}self.reset();self.install_source(loaded,shadow_control as i32);Ok(())}
    fn install_source(&mut self,loaded:OwnedImage,shadow_control:i32){self.state.source=loaded.clone();self.state.loaded=loaded;self.shadow_control=Some(shadow_control);self.state.parameters["shadowControl"]=json!(shadow_control)}
    /// Replace an oversized source with the recommended raster. Like a
    /// new source, this drops derived processing/editing state, not controls.
    /// The source-alpha classification is the exception: it is taken from the
    /// loaded raster before the shrink and kept, so a binary-alpha source stays
    /// binary even when block averaging produces partial alpha.
    pub fn shrink_source(&mut self)->bool{
        let Some(loaded)=crate::image_resize::shrink_source_image(&self.state.loaded)else{return false};
        let shadow_control=self.shadow_control.expect("loaded source has shadow control");
        let source_alpha_type=self.source_alpha_type();
        self.reset();self.install_source(loaded,shadow_control);self.source_alpha_type=Some(source_alpha_type);true
    }
    fn begin_task(&mut self){self.cancel.store(false,Ordering::Relaxed);self.state.cancelled=false;self.state.progress=0}
    fn notify(&mut self,event:DocumentProgress,observer:&mut Option<&mut DocumentObserver>)->Result<(),String>{
        self.state.progress=event.percent;
        if let Some(callback)=observer.as_deref_mut(){
            self.state.random_state=self.session.random_state();
            self.state.cancelled=self.cancel.load(Ordering::Relaxed);
            observer_result(&self.cancel,callback(&event,&self.state))?;
        }
        if self.cancel.load(Ordering::Relaxed){return Err(CANCEL_TASK.into())}
        Ok(())
    }
    fn apply_profile(&mut self,settings:&DocumentSettings,mut parameters:Value){if let Some(shadowing)=parameters["shadowing"].as_bool(){self.shadowing=shadowing;self.cluster_colors=parameters["clusterColors"].as_bool().unwrap_or(self.cluster_colors)}parameters["shadowing"]=json!(self.shadowing);parameters["clusterColors"]=json!(self.cluster_colors);if let Some(c)=self.shadow_control{parameters["shadowControl"]=json!(c)}let use_palette=matches!(settings.palette_mode,0|1);parameters["usePalette"]=json!(use_palette);self.state.parameters=parameters;if use_palette{if let Some(segmentation)=self.state.segmentation.as_mut(){segmentation.palette=settings.palette.clone()}}}
    fn prepare_source(&mut self,settings:&DocumentSettings)->Result<(),String>{let loaded=&self.state.loaded;let color=settings.background.map(|v|v as f64);let composed=composite_source_image(loaded.width,loaded.height,&loaded.bgra,matches!(settings.background_mode,1|2),&color);let mode=self.state.parameters["Preprocessor::filter_type"].as_f64().unwrap_or(0.0) as u32;let amount=self.state.parameters["Preprocessor::reduce_noise_order"].as_f64().unwrap_or(0.0) as u32;self.state.source=filter_prepared_image(composed,mode,amount)?;self.state.processed=mode!=0;Ok(())}
    fn parameters(settings:&DocumentSettings,stage:&str)->Result<Value,String>{let categories=["photograph","artwork-with-blending","artwork-without-blending"];let levels=["high","medium","low"];if !settings.advanced{return resolve_parameters(&json!({"stage":stage,"mode":"basic","category":categories.get(settings.category as usize).copied().unwrap_or("unclassified"),"quality":levels.get(settings.quality as usize)}))}let mut p=json!({"stage":stage,"mode":"advanced"});match stage{"palette"=>{p["colorSensitivity"]=json!(levels[settings.sensitivity as usize]);p["antiAlias"]=json!(settings.anti_alias)},"segmentation"=>{p["complexity"]=json!(settings.complexity);p["minimumPixels"]=json!(settings.minimum_pixels);p["artifactRejection"]=json!(["none","moderate","aggressive"][settings.artifact_rejection as usize]);p["clusterColors"]=json!(settings.cluster_colors)},_=>{p["smoothness"]=json!(settings.smoothness);p["curveComplexity"]=json!(settings.curve_complexity);p["detectCorners"]=json!(settings.detect_corners);p["antiAlias"]=json!(settings.smoothing_anti_alias)}}resolve_parameters(&p)}
    fn key(&self,stage:&str,settings:&DocumentSettings)->Result<String,String>{Ok(match stage{"palette"=>document_palette_key(settings),"segmentation"=>document_segmentation_key(settings),"smoothing"=>document_smoothing_key(settings,&self.state.stage_keys.segmentation_edits),"fitting"=>document_fitting_key(settings,&self.state.stage_keys.segmentation_edits),_=>return Err("Document task stage must be classification, palette, segmentation, smoothing or fitting.".into())})}
    fn current_key(&self,stage:&str)->&str{match stage{"palette"=>&self.state.stage_keys.palette,"segmentation"=>&self.state.stage_keys.segmentation,"smoothing"=>&self.state.stage_keys.smoothing,_=>&self.state.stage_keys.fitting}}
    fn palette_range(input:&Value)->Result<(usize,usize),String>{let read=|name:&str|input[name].as_f64().filter(|v|v.fract()==0.0&&(2.0..=24.0).contains(v)).map(|v|v as usize).ok_or_else(||format!("Document {name} must be an integer from 2 through 24."));let lower=read("lower")?;Ok((lower,lower.max(read("upper")?)))}
    fn palette_controls(&self)->AnalysisControls{let p=&self.state.parameters;AnalysisControls{width:self.state.working.width,height:self.state.working.height,bins:if p["PaletteFinder::use_16_hist_bins"].as_f64()!=Some(0.0){16}else{8},connected:p["PaletteFinder::use_26_connected_peaks"].as_f64()!=Some(0.0),anti_alias:p["Shared::is_anti_aliased"].as_f64()!=Some(0.0),cost_per_color:p["PaletteFinder::cost_per_color"].as_f64().unwrap_or(f64::NAN),edge_scale:p["EdgeImage::edge_weight_scale"].as_f64().unwrap_or(f64::NAN),edge_floor:p["EdgeImage::edge_weight_floor"].as_f64().unwrap_or(f64::NAN)}}
    fn finish_task(&mut self,settings:DocumentSettings){self.state.status=0;self.state.progress=100;self.state.settings=settings;}
    /// Classification and vector continuations check cancellation after progress 100,
    /// before copying document-owned settings and both editing histories.
    fn finish_cancellable_task(&mut self,settings:DocumentSettings)->bool{
        self.state.progress=100;
        if self.cancel.load(Ordering::Relaxed){self.state.status=2;false}
        else{self.finish_task(settings);true}
    }
    fn analyze_settings(&mut self,settings:DocumentSettings,lower:usize,last:usize,mut observer:Option<&mut DocumentObserver>)->Result<(),String>{let parameters=Self::parameters(&settings,"palette")?;if parameters["Shared::is_anti_aliased"].as_f64()!=Some(0.0)&&(self.state.loaded.width<2||self.state.loaded.height<2){return Err("Anti-alias document analysis needs dimensions of at least 2 by 2.".into())}self.begin_task();self.apply_profile(&settings,parameters);let key=document_palette_key(&settings);let changed=key!=self.state.stage_keys.palette;if changed{self.state.completed.fill(0)}self.state.stage_keys.palette=key;let work=changed||(lower..=last).any(|n|self.state.completed[n]==0);
        if work{self.prepare_source(&settings)?;let source=&self.state.source;self.state.working=reduce_working_image(source.width,source.height,&source.bgra,self.state.parameters["Shared::is_anti_aliased"].as_f64()!=Some(0.0),true);let prepared=PreparedPaletteAnalysis::from_prepared(&self.state.working.bgra,self.palette_controls());let session=self.session.clone();let pixels=self.state.working.bgra.clone();
            for count in lower..=last{if self.state.completed[count]!=0{continue}let candidate=prepared.evaluate(&session,&pixels,count,Some(&mut|iteration,palette,indices|{let width=self.state.working.width;let height=self.state.working.height;let map=self.state.segmentation.get_or_insert_with(||SegmentationSnapshot{width,height,indices:None,palette:Vec::new(),counts:Vec::new(),color_indices:Vec::new()});if map.width!=width||map.height!=height{map.indices=None}map.width=width;map.height=height;map.palette=palette.to_vec();if let Some(indices)=indices{map.indices=Some(indices.to_vec())}let fraction=((iteration as f64*5.0*0.04).min(1.0)+(count-lower) as f64)*(1.0/(last-lower+1) as f64);self.notify(DocumentProgress{stage:"palette",phase:0,substep:0,counter:iteration as i32,fraction,percent:(fraction*100.0+0.5).trunc() as i32,color_count:Some(count),iteration:Some(iteration)},&mut observer)}))?;
                let map=self.state.segmentation.as_mut().expect("refinement publishes live map");map.indices=Some(candidate.generated.indices.clone());map.palette=candidate.generated.palette.clone();self.state.palettes[count]=candidate.generated.palette.chunks_exact(4).flat_map(|c|c.iter().rev().copied()).collect();self.state.scores[count]=candidate.score.total;self.state.completed[count]=1;self.candidates[count]=Some(candidate);
            }
            if lower==2&&last==12{let candidates:Vec<_>=self.candidates[2..13].iter().map(|c|c.as_ref().expect("completed palette").clone()).collect();let (_,classification)=prepared.classify(&pixels,&candidates)?;let mut minimum=lower;let mut minimum_score=self.state.scores[lower];for count in lower..25{if self.state.scores[count]<minimum_score{minimum=count;minimum_score=self.state.scores[count]}self.state.scores[count]=1.0}if classification.mode==2{self.state.scores[minimum]=0.75}else{self.state.scores[classification.color_count as usize]=0.0}}
        }self.finish_task(settings);Ok(())
    }
    fn classify(&mut self,input:&Value)->Result<TaskResult,String>{let settings=read_document_settings(input).map_err(|e|e.to_string())?;let extension=input["extension"].as_str().ok_or("Document classification requires an explicit extension string.")?;if self.state.loaded.width<2||self.state.loaded.height<2{return Err("Document classification needs dimensions of at least 2 by 2.".into())}let parameters=resolve_parameters(&json!({"stage":"classification"}))?;self.begin_task();self.apply_profile(&DocumentSettings{palette_mode:2,..settings.clone()},parameters);self.prepare_source(&settings)?;self.state.stage_keys.segmentation.clear();let source=self.state.source.clone();let image=ImageState{working:source.clone(),source};let analysis=analyze_prepared_image(&self.session,image,&self.state.parameters,extension,self.palette_controls())?;self.state.working=analysis.image.working.clone();self.state.parameters=analysis.parameters.clone();
        // Classification publishes candidate pixels before region segmentation.
        // Existing region metadata has a separate lifetime and must survive.
        let candidate=analysis.palette_analysis.candidates.last().unwrap();
        let (width,height)=(self.state.working.width,self.state.working.height);
        let map=self.state.segmentation.get_or_insert_with(||SegmentationSnapshot{width,height,indices:None,palette:Vec::new(),counts:Vec::new(),color_indices:Vec::new()});
        map.width=width;map.height=height;map.indices=Some(candidate.generated.indices.clone());map.palette=candidate.generated.palette.clone();
        let c=analysis.image_analysis.classification;let p=analysis.palette_analysis.classification;self.state.classification=DocumentClassification{category:c.image_type as i32,quality:c.quality as i32,palette_mode:p.mode as i32,color_count:p.color_count as i32};self.finish_cancellable_task(settings.clone());Ok(TaskResult{did_work:true,settings,state:self.snapshot(),analysis:Some(analysis)})
    }
    fn segment_settings(&mut self,settings:DocumentSettings,encoding:Option<&str>,mut observer:Option<&mut DocumentObserver>)->Result<(),String>{if matches!(settings.palette_mode,0|1)&&settings.palette.is_empty(){return Err("Fixed document segmentation needs at least one palette color.".into())}let retain_automatic_colors=match encoding{Some("straight")=>false,Some("premultiplied")=>true,Some(_)=>return Err("Palette encoding must be straight or premultiplied.".into()),None=>self.automatic_palettes.iter().any(|(mode,palette)|*mode==settings.palette_mode&&*palette==settings.palette)};let parameters=Self::parameters(&settings,"segmentation")?;if parameters["Shared::is_anti_aliased"].as_f64()!=Some(0.0)&&(self.state.loaded.width<2||self.state.loaded.height<2){return Err("Anti-alias document segmentation needs dimensions of at least 2 by 2.".into())}self.begin_task();self.apply_profile(&settings,parameters);let key=document_segmentation_key(&settings);let work=key!=self.state.stage_keys.segmentation||(encoding.is_some()&&retain_automatic_colors!=self.segmentation_palette_premultiplied);self.state.stage_keys.segmentation=key;
        if work{self.segmentation_palette_premultiplied=retain_automatic_colors;self.automatic_premultiplied_colors=retain_automatic_colors;self.prepare_source(&settings)?;self.state.working=self.state.source.clone();let pixels=self.state.working.clone();let palette=matches!(settings.palette_mode,0|1).then_some(settings.palette.as_slice());let mut owner=SegmentationState::new(self.state.segmentation.as_ref(),pixels.width,pixels.height,palette);self.region_palette=None;if let Some(f)=self.state.fitting.as_mut(){f.complete=false}let mut parameters=self.state.parameters.clone();let result=owner.run(Raster{width:pixels.width,height:pixels.height,bgra:&pixels.bgra},&mut parameters,palette,&mut|event,live|{self.state.segmentation=Some(live.clone());if let Some(minimum)=event.minimum_pixels{self.state.parameters["Segmenter::min_num_pixels"]=json!(minimum)}self.notify(DocumentProgress{stage:"segmentation",phase:event.phase,substep:event.substep,counter:event.counter,fraction:event.fraction,percent:event.percent,color_count:None,iteration:None},&mut observer)}).map(|_|());self.state.parameters=parameters;
            if let Err(error)=result{self.state.stage_keys.segmentation.clear();self.state.stage_keys.segmentation_edits.clear();self.state.stage_keys.smoothing.clear();self.state.stage_keys.fitting.clear();return self.interrupted(error)}
            let segmented=owner.into_snapshot();self.region_palette=Some(segmented.palette.clone());self.state.segmentation=Some(segmented);self.region_identity=self.region_identity.wrapping_add(1);self.state.contours=None;self.state.smoothing=None;self.state.fitting=None;self.state.stage_keys.segmentation_edits.clear();self.state.stage_keys.smoothing.clear();self.state.stage_keys.fitting.clear();
        }self.finish_task(settings);Ok(())
    }
    fn interrupted(&mut self,error:String)->Result<(),String>{if error!=CANCEL_TASK{return Err(error)}self.cancel.store(true,Ordering::Relaxed);self.state.status=2;self.state.progress=100;Ok(())}
    fn bind_smoothing(&mut self)->Result<(),String>{let geometry=self.state.contours.as_ref().ok_or("Document fitting needs completed contours.")?;match self.fitter.as_mut(){None=>self.fitter=Some(ContourFitter::new(geometry)?),Some(f) if self.fitter_identity==self.region_identity=>f.set_contours(geometry)?,Some(f)=>f.set_regions(geometry)?}self.fitter_identity=self.region_identity;Ok(())}
    fn smooth_settings(&mut self,settings:DocumentSettings,mut observer:Option<&mut DocumentObserver>)->Result<(),String>{if self.region_palette.is_none(){return Err("Document smoothing needs completed segmentation.".into())}let parameters=Self::parameters(&settings,"smoothing")?;self.begin_task();self.apply_profile(&settings,parameters);let key=document_smoothing_key(&settings,&self.state.stage_keys.segmentation_edits);let work=key!=self.state.stage_keys.smoothing;self.state.stage_keys.smoothing=key;
        if work{
            let map=self.state.segmentation.as_ref().unwrap();
            let indices:Vec<i64>=map.indices.as_ref().ok_or("Document smoothing needs produced labels.")?.iter().map(|v|*v as i64).collect();
            let counts:Vec<i64>=map.counts.iter().map(|v|*v as i64).collect();
            let color_indices:Vec<i64>=map.color_indices.iter().map(|v|*v as i64).collect();
            let palette:Vec<f64>=self.region_palette.as_ref().unwrap().iter().map(|v|*v as f64).collect();
            let geometry=extract_contours(&ContourInput{width:map.width as f64,height:map.height as f64,indices:&indices,counts:&counts,color_indices:&color_indices,palette:&palette,anti_alias:Some(self.state.parameters["Shared::is_anti_aliased"].as_f64()!=Some(0.0))}).map_err(|e|e.to_string())?;
            // Region IDs own creation slots even after controls reload a shorter
            // live palette. Overlay that palette's entire prefix before handing
            // the complete, stage-owned table to the sampler. Output colors still
            // come from the unchanged creation palette in the contour geometry.
            let mut sampling_palette=palette;
            sampling_palette.resize(sampling_palette.len().max(map.palette.len()),0.0);
            for (slot,&color) in sampling_palette.iter_mut().zip(&map.palette){*slot=color as f64;}
            let pixels=self.state.working.clone();let parameters=self.state.parameters.clone();self.state.fitting=None;let session=self.session.clone();
            let mut checkpointed = false;
            let result=smooth_contour_geometry(&SmoothContourInput{width:pixels.width as i64,height:pixels.height as i64,bgra:&pixels.bgra,geometry:&geometry,indices:&indices,palette:&sampling_palette,parameters:&parameters},&mut||session.next_random(),Some(&mut |event, live| {
                // Keep the last checkpoint on engine errors as well as cancellation.
                // Coordinates and penalties change each iteration. Region boundaries
                // can change during corner puncture between phases.
                if let Some(previous) = self.state.smoothing.as_mut().filter(|_| checkpointed) {
                    previous.geometry.nodes.clone_from(&live.geometry.nodes);
                    if previous.geometry.regions != live.geometry.regions {
                        previous.geometry.regions.clone_from(&live.geometry.regions);
                    }
                    previous.penalty_counts.copy_from_slice(live.penalty_counts);
                } else {
                    self.state.smoothing = Some(SmoothedContours {
                        geometry: live.geometry.clone(),
                        penalty_counts: live.penalty_counts.to_vec(),
                        border_counts: live.border_counts,
                        reference_positions: live.reference_positions.to_vec()});
                    checkpointed = true;
                }
                if observer.is_some() { self.state.contours = Some(live.geometry.clone()); }
                self.notify(DocumentProgress {
                    stage: "smoothing", phase: event.phase, substep: event.substep, counter: event.counter,
                    fraction: event.fraction, percent: event.percent, color_count: None, iteration: None}, &mut observer)
            }));
            if result.is_err() && checkpointed && observer.is_none() {
                self.state.contours = self.state.smoothing.as_ref().map(|snapshot| snapshot.geometry.clone());
            }
            match result{Ok(smoothed)=>{self.state.contours=Some(smoothed.geometry.clone());self.state.smoothing=Some(smoothed)},Err(e)=>{self.state.stage_keys.smoothing.clear();self.state.stage_keys.fitting.clear();if self.state.contours.is_some(){self.bind_smoothing()?}return self.interrupted(e)}}self.state.fitting=None;self.state.stage_keys.fitting.clear();self.bind_smoothing()?;
        }
        if !self.finish_cancellable_task(settings){self.state.stage_keys.smoothing.clear();self.state.stage_keys.fitting.clear()}
        Ok(())
    }
    fn sync_fitting(&mut self,snapshot:FitterSnapshot){if let Some(contours)=self.state.contours.as_mut(){for (n,f) in contours.nodes.iter_mut().zip(&snapshot.nodes){n.kind=f.kind}}let chains=self.state.fitting.as_mut().and_then(|f|f.output_chains.take());self.state.fitting=Some(DocumentFitting{complete:false,geometry:FittedGeometry{cubic_storage_slots:snapshot.cubic_storage_slots,cubics:snapshot.cubics,nodes:snapshot.nodes,regions:snapshot.regions},cubic_availability:snapshot.cubic_availability,output_chains:chains})}
    fn fit_settings(&mut self,settings:DocumentSettings,mut observer:Option<&mut DocumentObserver>)->Result<(),String>{if self.state.contours.is_none(){return Err("Document fitting needs completed contours.".into())}let parameters=Self::parameters(&settings,"fitting")?;self.begin_task();self.apply_profile(&settings,parameters);let key=document_fitting_key(&settings,&self.state.stage_keys.segmentation_edits);let work=key!=self.state.stage_keys.fitting;self.state.stage_keys.fitting=key;
        if work{let mut fitter=self.fitter.take().ok_or("Document fitting needs completed contours.")?;let parameters=FittingParameters::from_json(&self.state.parameters);let result=fitter.run(&parameters,Some(&mut|event,live:&ContourFitter|{if observer.is_some(){self.sync_fitting(live.snapshot())}self.notify(DocumentProgress{stage:"fitting",phase:event.phase,substep:event.substep,counter:event.counter,fraction:event.fraction,percent:event.percent,color_count:None,iteration:None},&mut observer)}));match result{Ok(geometry)=>{if let Some(contours)=self.state.contours.as_mut(){for (n,f) in contours.nodes.iter_mut().zip(&geometry.nodes){n.kind=f.kind}}let output_chains=Some(assemble_output_shapes(&geometry));self.background.accept_vectors(geometry.regions.len());self.state.fitting=Some(DocumentFitting{complete:true,geometry,cubic_availability:fitter.cubic_availability(),output_chains});self.fitter=Some(fitter)},Err(error)=>{self.sync_fitting(fitter.snapshot());self.fitter=Some(fitter);self.state.stage_keys.fitting.clear();return self.interrupted(error)}}
        }
        if !self.finish_cancellable_task(settings){self.state.stage_keys.fitting.clear()}
        Ok(())
    }
    fn run_task(&mut self,stage:&str,input:&Value,observer:Option<&mut DocumentObserver>)->Result<TaskResult,String>{if stage=="classification"{return self.classify(input)}let settings=read_document_settings(input).map_err(|e|e.to_string())?;let mut work=self.key(stage,&settings)?!=self.current_key(stage);if stage=="segmentation"{match input["paletteEncoding"].as_str(){Some("straight")=>work|=self.segmentation_palette_premultiplied,Some("premultiplied")=>work|=!self.segmentation_palette_premultiplied,Some(_)=>return Err("Palette encoding must be straight or premultiplied.".into()),None=>{}}}let range=if stage=="palette"{Some(Self::palette_range(input)?)}else{None};if let Some((lower,last))=range{work|=(lower..=last).any(|n|self.state.completed[n]==0)}if !work{if stage=="palette"{self.state.settings=settings.clone();}}else{match stage{"palette"=>{let (lower,last)=range.unwrap();self.analyze_settings(settings.clone(),lower,last,observer)?},"segmentation"=>self.segment_settings(settings.clone(),input["paletteEncoding"].as_str(),observer)?,"smoothing"=>self.smooth_settings(settings.clone(),observer)?,_=>self.fit_settings(settings.clone(),observer)?}}Ok(TaskResult{did_work:work,settings,state:self.snapshot(),analysis:None})}
    fn source_alpha_type(&mut self)->u8{*self.source_alpha_type.get_or_insert_with(||{let mut kind=0;for p in self.state.loaded.bgra.chunks_exact(4){if p[3]>0&&p[3]<255{return 2}if p[3]==0{kind=1}}kind})}
    fn merged_settings(&self,input:&Value)->Result<DocumentSettings,String>{let mut s=self.state.settings.to_json();let values=input.as_object().ok_or("Automatic processing requires controls with an extension.")?;for(k,v)in values{s.insert(k.clone(),v.clone());}read_document_settings(&Value::Object(s)).map_err(|e|e.to_string())}
    fn selected_palette(&self,count:usize)->Vec<f32>{self.state.palettes[count].chunks_exact(4).flat_map(|c|c.iter().rev().map(|v|(((*v as f64*65535.0+0.5).floor())/65535.0) as f32)).collect()}
    fn minimum_palette(&self)->Option<usize>{let mut minimum=1e10;let mut selected=None;for count in 0..25{if self.state.completed[count]!=0&&(self.state.scores[count] as f64)<minimum{minimum=self.state.scores[count] as f64;selected=Some(count)}}selected}
    pub fn run_automatic_with_observers(&mut self,input:&Value,mut observer:Option<&mut DocumentObserver>,mut on_stage:Option<&mut DocumentStageObserver>)->Result<AutomaticResult,String>{
        let extension=input["extension"].as_str().ok_or("Automatic processing requires an extension string.")?;let mut settings=self.merged_settings(input)?;settings.advanced=false;let alpha=self.source_alpha_type();let mut classify=Value::Object(settings.to_json());classify["extension"]=json!(extension);let result=self.run_task("classification",&classify,None)?;if result.state.status==2{return Err(CANCEL_TASK.into())}let c=&result.state.classification;let recommended=i32::from(c.category==1&&alpha==1);settings.category=c.category;settings.quality=c.quality;settings.palette_mode=c.palette_mode;settings.background_mode=recommended;settings.background=[1.0,1.0,1.0,recommended as f32];let mut selection=AutomaticSelection{settings,palette_count:None,recommended_background_mode:recommended};if let Some(cb)=on_stage.as_deref_mut(){cb("classification",&result,&selection)?}
        if matches!(selection.settings.palette_mode,0|1){let mut controls=Value::Object(selection.settings.to_json());controls["lower"]=json!(2);controls["upper"]=json!(12);let result=self.run_task("palette",&controls,observer.as_mut().map(|o|&mut **o as &mut DocumentObserver))?;let count=self.minimum_palette().ok_or("Automatic palette selection found no eligible candidate.")?;selection.palette_count=Some(count);selection.settings.palette=self.selected_palette(count);if selection.settings.category==1{let working=&self.state.working;selection.settings.palette=crate::palette_core::refine_thin_palette(working.width,working.height,&working.bgra,&selection.settings.palette);}if let Some(cb)=on_stage.as_deref_mut(){cb("palette",&result,&selection)?}}
        // Keep the selected palette provenance even if segmentation is interrupted.
        // Current fitted geometry retains its own encoding until segmentation replaces it.
        self.remember_generated_palette(selection.settings.palette_mode,&selection.settings.palette);
        for stage in ["segmentation","smoothing","fitting"]{let result=self.run_task(stage,&Value::Object(selection.settings.to_json()),observer.as_mut().map(|o|&mut **o as &mut DocumentObserver))?;if result.did_work&&result.state.status==2{return Err(CANCEL_TASK.into())}if stage=="segmentation"{self.automatic_premultiplied_colors=self.state.stage_keys.segmentation_edits.is_empty();}if let Some(cb)=on_stage.as_deref_mut(){cb(stage,&result,&selection)?}}
        Ok(AutomaticResult{settings:selection.settings,palette_count:selection.palette_count,source_alpha_type:alpha,recommended_background_mode:recommended,state:self.snapshot()})
    }
    pub fn background_state(&self)->BackgroundSnapshot{self.background.snapshot()}
}
