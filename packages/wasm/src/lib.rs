mod utils;

use core::fmt;

use quadtree::{shapes::Rect, Point, Quadtree, Vec2};
use wasm_bindgen::prelude::*;
use wasm_bindgen_test::console_log;

pub type SelectedElement = u8;
pub type isSelected = bool;

#[wasm_bindgen]
#[derive(Clone, Copy)]
pub struct Vector2D {
    pub x: f32,
    pub y: f32,
}
impl Vector2D {
    pub fn new(x: f32, y: f32) -> Self {
        Self { x, y }
    }
    pub fn distance(&self, other: &Vector2D) -> f32 {
        (self.x - other.x).powi(2) + (self.y - other.y).powi(2)
    }
}

#[derive(Clone, Copy)]
#[wasm_bindgen]
pub struct NoteDisplay {
    pub position_x: f32,
    pub position_y: f32,
    pub size_x: f32,
    pub size_y: f32,
    pub is_selected: isSelected,
}
impl Point for NoteDisplay {
    fn point(&self) -> Vec2 {
        Vec2 {
            x: self.position_x,
            y: self.position_y,
        }
    }
}

#[wasm_bindgen]
pub struct Editor {
    width: u32,
    height: u32,
    cells: Vec<NoteDisplay>,
    tree: Quadtree<NoteDisplay>,
}

#[wasm_bindgen]
impl Editor {
    #[wasm_bindgen(constructor)]
    pub fn new(width: u32, height: u32) -> Self {
        let cells = Vec::new();

        let tree = Quadtree::new(
            Rect {
                aa: Vec2 { x: 0.0, y: 0.0 },
                bb: Vec2 {
                    x: width as f32,
                    y: height as f32,
                },
            },
            4,
            4,
        );

        Self {
            width,
            height,
            cells,
            tree,
        }
    }

    pub fn add_note(&mut self, note: NoteDisplay) -> bool {
        self.cells.push(note);
        self.tree.insert(&note);

        console_log!("Adding note to editor");
        true
    }

    pub fn add_notes(&mut self) {}

    pub fn get_note(&self) {}

    pub fn remove_note(&mut self) {}

    pub fn query(&self) -> Vec<NoteDisplay> {
        Vec::new()
    }
}

impl fmt::Display for Editor {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(
            f,
            "Editor {{ width: {}, height: {}, cells: {} }}",
            self.width,
            self.height,
            self.cells.len()
        )
    }
}

#[wasm_bindgen]
extern "C" {
    fn alert(s: &str);
}

#[wasm_bindgen]
pub fn greet() {
    alert("Hello, wasm!");
}
