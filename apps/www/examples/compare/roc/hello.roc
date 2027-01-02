app [main!] {
    cli: platform "https://github.com/roc-lang/basic-cli/releases/download/0.29.0/9WyaGWRAjfxQYBS6Q1BkXR3F1mauDvLUzQDaQmLVAWWC.tar.zst",
}

import cli.Stdout

main! = |_args| {
    Stdout.line!("hello")
}
