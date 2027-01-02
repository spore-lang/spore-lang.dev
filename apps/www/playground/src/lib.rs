//! One in-memory file. No filesystem, WASI, JS callbacks, or Platform capabilities.
use serde_json::{Value, json};
use sporec_parser::{Kind, Source, Span};
use std::cell::RefCell;

fn diagnostic(code: &str, message: &str, span: Span) -> Value {
    json!({"error": {"code": code, "message": message, "start": span.start, "end": span.end}})
}

fn evaluate(source: &str, execute: bool, editable: usize) -> Value {
    // Only the exercise has a locked test harness. Parse the student's portion
    // on its own so additional definitions cannot replace or absorb the policy.
    if editable > 0 {
        let fragment = match sporec_parser::parse(&source[..editable]) {
            Ok(module) => module,
            Err(e) => return diagnostic("parse_error", &e.message, e.span),
        };
        if !matches!(&fragment.items[..], [f] if f.kind == Kind::Fn
            && f.name.node == "free" && f.source == Source::Ordinary && f.body.is_some())
        {
            return diagnostic(
                "exercise",
                "Keep just the free function here. Use the sandbox for a complete file.",
                Span::new(0, editable),
            );
        }
    }
    let module = match sporec_parser::parse(source) {
        Ok(module) => module,
        Err(e) => return diagnostic("parse_error", &e.message, e.span),
    };
    let checked = match sporec_typeck::check_package(&["playground".into()], &[module]) {
        Ok(report) => report,
        Err(e) => return diagnostic(e.code, &e.message, e.span),
    };
    let mut result = json!({"checked": true});
    if !execute {
        return result;
    }
    let image = &checked.image;
    let mut tests = Vec::new();
    for entry in &image.functions {
        if let Some(name) = entry.strip_prefix("#root.")
            && name.rsplit('.').next().unwrap().starts_with("test_")
        {
            match sporec_interp::run_test(image, entry) {
                Ok(passed) => tests.push(json!({"name": name, "passed": passed})),
                Err(message) => return json!({"runtimeError": message}),
            }
        }
    }
    result["tests"] = Value::Array(tests);
    match sporec_interp::run(image, "main") {
        Ok(output) => result["output"] = Value::String(output),
        Err(message) => result["runtimeError"] = Value::String(message),
    }
    result
}

// A fresh instance owns the input and result for one call. The worker copies
// UTF-8 bytes into the reserved slice, then reads the JSON from the same buffer.
thread_local! {
    static BUFFER: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) };
}

#[unsafe(no_mangle)]
pub extern "C" fn reserve(len: usize) -> *mut u8 {
    BUFFER.with_borrow_mut(|bytes| {
        bytes.resize(len, 0);
        bytes.as_mut_ptr()
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn evaluate_file(execute: bool, editable: usize) -> *const u8 {
    BUFFER.with_borrow_mut(|bytes| {
        let result = evaluate(std::str::from_utf8(bytes).unwrap(), execute, editable);
        *bytes = serde_json::to_vec(&result).unwrap();
        bytes.as_ptr()
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn result_length() -> usize {
    BUFFER.with_borrow(Vec::len)
}
