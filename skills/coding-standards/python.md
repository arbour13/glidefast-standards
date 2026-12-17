# Python

These rules add to the core rules in [SKILL.md](SKILL.md) for Python. Python's own style guide, PEP 8, holds where these don't say otherwise.

## Formatting

- Four-space indent, as PEP 8 sets.
- Single quotes, as in every language. A docstring uses triple double quotes.
- Two blank lines between top-level functions and classes.

## Names

- Functions and variables are snake_case: `read_export`. Classes are PascalCase, and an abbreviation in one is a word: `XmlReader`. Module constants are all caps: `LOAD_ORDER`.

## Code

- Open a script with a docstring that says what it does and how to run it, with its arguments.
- Put the work in functions, and start it from `if __name__ == '__main__':`.
- Use the standard library first. Add a package only when the standard library can't do the job.
- Type hints on every function's parameters and return value.
- Format strings with f-strings.
- Use `pathlib` for paths, and `with` to open files.
- Prefer a list comprehension to a loop that builds a list. A plain `for` loop is fine for work that has side effects.
- Catch a named exception, never a bare `except:`.
- Run another program with `subprocess.run` and its arguments as a list, never `shell=True` with input.
