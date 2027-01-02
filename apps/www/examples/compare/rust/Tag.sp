fn tag(frame: List[Byte]) -> Option[Byte] {
    match frame {
        List.Empty {} => Option[Byte].None {},
        List.Item { value: let x, ... } =>
            Option[Byte].Some { value: x },
    }
}

fn first(x: Byte, rest: List[Byte]) -> (
    tag(List[Byte].Item { value: x, rest: rest })
        ~= Option[Byte].Some { value: x }
) {
    refl(Option[Byte].Some { value: x })
}

fn main() -> Option[Byte] {
    tag([7u8, 9u8])
}
