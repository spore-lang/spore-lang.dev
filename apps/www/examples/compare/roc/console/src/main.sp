import cli;

fn main(_args: List[Str]) ~> cli.Exit {
    match cli.print("hello\n") {
        cli.WriteResult.Written {} => cli.Exit.Success {},
        cli.WriteResult.Failed { ... } => cli.Exit.Failure {},
    }
}
