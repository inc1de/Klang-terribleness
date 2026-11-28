# K Language

![K Language](assets/klang-banner.svg)

K is a statically typed systems language for low-level programs, kernels, and UEFI experiments. The `kcc` compiler turns K source into native x86-64 programs, with hosted and freestanding modes for Linux and Windows.

**K 0.6.0** · **Linux x86-64** · **Windows x86-64** · **Self-hosted compiler**

K keeps a small syntax and exposes systems-level control through typed pointers, fixed-size arrays, direct memory access, port I/O, and inline assembly. K libraries use `.kl` files and are found automatically in project and compiler `lib/` folders.

## Why K

- Write a small native program with explicit types and predictable low-level access.
- Reuse `.kl` libraries without adding a library search flag for the standard `lib/` folders.
- Build hosted applications, freestanding programs, and kernel or UEFI experiments with one compiler.
- Use the K extension for VS Code for syntax highlighting, diagnostics, completions, and file icons.

The language and compiler are under active development. The compiler defines the supported grammar; this guide follows it without extending K syntax. See the [roadmap](ROADMAP.md) and [learning guide](learn-K/README.md).

Explore the [K project landing page](site/index.html) for a short introduction and links to downloads.

## Install and compile

Download the compiler from the [GitHub Releases](https://github.com/sickbssick/Klang/releases) page.

On Linux:

```sh
chmod +x kcc
./kcc --version
```

On Windows, open PowerShell in the extracted folder:

```powershell
.\kcc.exe --version
```

Compile and run a program:

```sh
kcc hello.k -o hello
./hello
```

On Windows:

```powershell
.\kcc.exe .\examples\hello.k -o .\hello.exe
.\hello.exe
```

Common compiler options:

| Option | Purpose |
| --- | --- |
| `-o <path>` | Set the output path |
| `-bo [path]` | Build an executable, optionally naming it |
| `-c` | Produce an object file |
| `-S` | Produce x86-64 assembly |
| `-I<dir>` | Add a directory to the `$unpack->` search path |
| `-l<lib>` | Pass a system library to the linker |
| `-L<dir>` | Add a system library search directory |
| `-ff` | Build without the standard C runtime |
| `-kernel` | Build for a freestanding kernel |
| `-T <script>` | Use a linker script |
| `-Wall` or `-derr` | Enable extra compiler warnings |
| `-Werror` | Treat warnings as errors |
| `-r` | Build and run |
| `-time` | Show compiler phase timings |
| `-h` | Show compiler help |

## Libraries

`$unpack->` includes a `.kl` source library in the program. If a project or compiler library folder contains `iostream.kl`, `$unpack-> <iostream>;` finds it by name. The compiler searches beside the importing file, the current directory, `lib/` under the current directory, the compiler's own `lib/` directory, and any optional directories passed with `-I`. Library lookup works with Windows and POSIX path separators.

That lets a project keep reusable libraries next to its sources:

```text
project/
  lib/
    vgahelp.kl
  main.k
```

```k
$unpack-> <vgahelp.kl>;
```

The `.kl` file is parsed and compiled as part of the program. It is not a separately linked object. Use `-l` for external system libraries such as `-lm`.

No `-I` flag is needed for the project or compiler `lib/` folders. `-I` remains available for extra include directories.

## Program structure

```k
$unpack-> <Safe>;
$entry-> <main>;

init::exec main[safe::nul] -> i32 {
    safe::print["Hello, K!\n"];
    ret 0;
}
```

`$unpack-> <Safe>;` enables the Safe runtime in a normal hosted program. `$entry-> <name>;` selects the entry function. Functions are declared with `init::exec`; `init::isr` declares an interrupt handler. A function with no parameters can use `[safe::nul]` or `[nul]`.

## Types and declarations

Built-in types are `void`, `bool`, `char`, `byte`, signed integers `i8`, `i16`, `i32`, `i64`, unsigned integers `u8`, `u16`, `u32`, `u64`, and floating point `f8`, `f16`, `f32`, `f64`. `double` aliases `f64`; `safe::str` is the Safe string type.

```k
def count: i64 = 12;
def total: mut, i64 = 0;
def label: *u8 = "status";
def values: [4]i64 = {2, 4, 6, 8};
```

Variables are immutable by default. Declare a mutable variable with `mut`. A `pub` global is visible to code that unpacks its library:

```k
def screen_width: pub, u8 = 80;
```

Pointer types use `*`, and `**` means two pointer levels. Fixed arrays use `[length]type`. The parser also accepts trailing `ar[length]` array syntax. Type aliases use `set`:

```k
set i32, int;
```

## Functions and expressions

Parameters have names and types. Return values use `ret`:

```k
init::exec add[left: i64, right: i64] -> i64 {
    ret left + right;
}
```

Calls and indexing use square brackets. Address and pointer dereference use `&` and `*`. Class members use `.` or `->` according to the expression's type.

K supports arithmetic `+ - * / % **`, comparisons `== != < > <= >=`, logical `&& || !`, and bitwise `& | ^ ~ << >>`. Increment and decrement can be written `++` and `--`.

## Control flow

```k
ifd (count > 0)>>do {
    safe::print["positive\n"];
} else>>do {
    safe::print["zero or negative\n"];
}

for (def i: mut, i64 = 0; i < 4; i++)>>do {
    safe::print["%d\n", i];
}

while (count > 0)>>do {
    count--;
}
```

`break;` exits the current loop and `continue;` begins its next iteration. `ifd`, `for`, and `while` conditions are enclosed in parentheses, followed by `>>do` and a block.

## Classes and enums

`class` declares a record whose fields each have an explicit type:

```k
class Point {
    x: i64;
    y: i64;
};
```

Enums use `list::enum`. Values auto-increment from zero unless assigned explicitly. Access a variant with `Direction::North` or `Direction@North`.

```k
list::enum Direction {
    North = 0,
    South,
    East,
    West
}
```

## Safe I/O and low-level operations

`safe::print[format, values...]` supports `%d` for signed integers, `%u` for unsigned integers, `%dd` for floating point, `%s` for strings, `%c` for characters, `%b` for booleans, and `%%` for a percent sign. `safe::getin[format, destinations...]` accepts mutable `i64` with `%d`, `u64` with `%u`, `f64` with `%dd`, and `char` with `%c`.

Low-level constructs include `raw::asm["..."];`, `raw::inb[port]`, `raw::inw[port]`, `raw::outb[port, value];`, and `raw::outw[port, value];`. `sizeof[type]` returns a type's size. Use `-ff` or `-kernel` for freestanding targets; kernel programs can also provide a linker script with `-T`.

## Comments

`;;` begins a line comment. `;*` and `*;` delimit a block comment.

## VS Code

Install the extension from `vscode-k/` or from the Marketplace package when published. It provides syntax highlighting, snippets, compiler diagnostics, completions, a K file icon, and a K Library icon. Set `k.kccPath` in VS Code settings if `kcc` is not on `PATH`. Select **K File Icons** from the File Icon Theme picker to show the file icons.

The extension's Marketplace icon is [`vscode-k/icons/extension-icon.png`](vscode-k/icons/extension-icon.png).

## Learning material

The [`learn-K/`](learn-K/) folder contains a guided introduction, language reference, compiler guide, and bare-metal notes.

## Examples

- [`examples/hello.k`](examples/hello.k): types, formatted output, and loops
- [`examples/lowlevel.k`](examples/lowlevel.k): pointers and raw memory operations
- [`examples/kterm_demo.k`](examples/kterm_demo.k): library imports
- [`examples/uefi/`](examples/uefi/): UEFI kernel example

## License

K is proprietary. See [`LICENSE`](LICENSE) for the project terms. All rights are reserved.

## Contributing and support

Use [GitHub Issues](https://github.com/sickbssick/Klang/issues) for compiler bug reports and feature requests. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before sending patches. Security issues should follow [`SECURITY.md`](SECURITY.md).

For licensing or partnership enquiries, contact Sick666 at sickbssick@gmail.com.
