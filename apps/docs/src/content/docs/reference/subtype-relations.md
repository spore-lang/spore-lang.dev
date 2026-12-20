---
title: Subtype relations
description: Declare a parent type, satisfy a function field with a method, and adapt an existing type with a wrapper.
sidebar:
  order: 5
---

A function that takes a `Display` needs a way to render its argument. A `Label` already has the text to display. Declare `Label <: Display` in the definition of `Label` so the function can accept a label directly.

## Satisfy a function field

```text
type Display {
    pub field render: () -> Str;
}

type Label <: Display {
    pub field text: Str;
    pub method render() -> Str { self.text }
}

fn show(item: Display) -> Str { item.render() }

fn main() -> Str { show(Label { text: "ready" }) }
```

`main()` returns `"ready"`. The call to `show` gives it the `Display` view of the label. Reading `item.render` gets a function bound to that label. The parentheses call it.

The field in `Display` describes the function a caller needs. The method in `Label` supplies that function for every label, so the constructor takes only `text`. The implicit receiver `self` adds no argument to `() -> Str`.

A field with a default still lets the caller supply a value. A method fixes the implementation. Neither the caller nor a subtype of `Label` can replace `render` again. To leave a requirement open, use a field. A declaration like `method render() -> Str;` lacks the required body.

## Adapt an existing type

A parent belongs in the original `type` or `case` header. If you cannot change `Ticket`, wrap it in a type you define. Add this code below the first example.

```text
type Ticket { pub field code: Str; }

type Badge where Badge <: Display {
    pub field ticket: Ticket;
    pub method render() -> Str { self.ticket.code }
}

fn show_ticket(ticket: Ticket) -> Str {
    show(Badge { ticket: ticket })
}
```

`show_ticket(Ticket { code: "A17" })` returns `"A17"`. The `where` clause has the same effect as `type Badge <: Display`. Only `Badge` gains that parent. Writing `where Ticket <: Display` on `Badge` would try to change an unrelated type.

## Read a relation in context

| Form | Meaning |
| --- | --- |
| `type Label <: Display` | Establish the relation and check that the definition satisfies the parent. |
| `[T <: Display]` | Require a type argument with an existing relation to `Display`. |
| `(Label <: Display)` | State a proposition about the relation. |
| `label: Display;` | Check that an existing value named `label` can be used as a `Display`. |

The [Spec grammar](https://github.com/spore-lang/spore-spec/blob/main/spec/conformance/cases/syntax/accept/subtype-proposition-and-inheritance.sp) accepts the proposition form. [Spore at `200a74a`](https://github.com/spore-lang/spore/tree/200a74a51fc01404c569437bf227db911c1bc2fe) reports `unknown_operator` for `(Label <: Display)` in a parameter type. Both examples above run on that revision.

Older examples may use `impl Label <: Display;` or `Label <: Display;` as standalone declarations. Move the relation and its members into the original definition, even if you own both types. The grammar rejects both standalone forms and the reverse spelling `:>`. The name `impl` is an ordinary identifier. A membership check such as `label: Display;` cannot take a body to add missing members.

## Check every path to the parent

For a parent with `cases`, a record can target a specific branch. A subtype of the whole family must itself have cases, with each branch covered by the parent. When two paths lead to the same parent view, both must agree on the result. Declaration order cannot resolve a conflict.

See the specification for [type headers](https://github.com/spore-lang/spore-spec/blob/main/spec/syntax.md#g-relations), [member specialization](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-member-specialization) and [subtype checks](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-relation-completeness).
