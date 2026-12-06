#!/usr/bin/env python3
"""Validate the song books in static/song-books against reference.json's shape.

reference.json is an illustrative example, not valid JSON, so it is not parsed
at runtime. The rules below are derived from it and from what the app expects
(see src/lib/songbook.ts):

  * a book is a JSON object mapping category name -> list of songs
  * a song is an object with required "title" and "content" strings, optional
    "author" and "melody" strings (may be empty), and "page" as an integer,
    a numeric string, or null
  * no other fields are allowed (catches typos such as "melodyy")

Usage:
    python3 scripts/validate-song-books.py [BOOK.json ...]
    pnpm song-books:check

With no arguments, every *.json in static/song-books is validated except
index.json (the catalog) and reference.json (the example).
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

SONG_BOOK_DIR = Path(__file__).resolve().parent.parent / "static" / "song-books"
SKIP = {"index.json", "reference.json"}
SONG_FIELDS = {"page", "title", "author", "melody", "content"}
REQUIRED_FIELDS = {"title", "content"}


class DuplicateKeyError(ValueError):
    pass


def no_duplicate_keys(pairs: list[tuple[str, object]]) -> dict[str, object]:
    result: dict[str, object] = {}
    for key, value in pairs:
        if key in result:
            raise DuplicateKeyError(f"duplicate key {key!r}")
        result[key] = value
    return result


def validate_page(page: object) -> list[str]:
    if page is None or isinstance(page, bool):
        return (
            [] if page is None else ["'page' must be an int, a numeric string, or null"]
        )
    if isinstance(page, int):
        return []
    if isinstance(page, str):
        if page.strip() == "":
            return ["'page' string is empty"]
        if not page.strip().isdigit():
            return [f"'page' string {page!r} is not numeric"]
        return []
    return ["'page' must be an int, a numeric string, or null"]


def validate_song(song: object) -> tuple[list[str], list[str]]:
    """Return (errors, warnings) for one song."""
    if not isinstance(song, dict):
        return ([f"song must be an object, got {type(song).__name__}"], [])

    errors: list[str] = []
    warnings: list[str] = []
    missing = REQUIRED_FIELDS - song.keys()
    if missing:
        errors.append(f"missing required field(s): {', '.join(sorted(missing))}")
    unknown = song.keys() - SONG_FIELDS
    if unknown:
        errors.append(f"unknown field(s): {', '.join(sorted(unknown))}")

    for field in ("title", "content", "author", "melody"):
        if field in song and not isinstance(song[field], str):
            errors.append(
                f"'{field}' must be a string, got {type(song[field]).__name__}"
            )

    for field in ("author", "melody"):
        if field in song and isinstance(song[field], str):
            item = song[field].lower()
            if "mel:" in item:
                # Some songbooks add prefix mel: to the melody, this is automatically added by the app so it looks bad if this is also included.
                warnings.append(f"{field} contains mel:, might be an error?")
            if "text:" in item:
                warnings.append(f"{field} contains text:, might be an error?")

    if isinstance(song.get("title"), str) and not song["title"].strip():
        errors.append("'title' is empty")
    if isinstance(song.get("content"), str) and not song["content"].strip():
        # Several real entries are placeholders or point at another book.
        warnings.append("'content' is empty")

    if "page" in song:
        errors.extend(validate_page(song["page"]))
    return errors, warnings


def validate_book(path: Path) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
    try:
        with path.open(encoding="utf-8") as handle:
            book = json.load(handle, object_pairs_hook=no_duplicate_keys)
    except DuplicateKeyError as exc:
        return ([f"invalid JSON: {exc}"], [])
    except json.JSONDecodeError as exc:
        return ([f"invalid JSON: {exc}"], [])
    except OSError as exc:
        return ([f"cannot read file: {exc}"], [])

    if not isinstance(book, dict):
        return ([f"top level must be an object, got {type(book).__name__}"], [])
    if not book:
        return (["book has no categories"], [])

    for category, songs in book.items():
        if not isinstance(songs, list):
            errors.append(
                f"category {category!r}: must be a list, got {type(songs).__name__}"
            )
            continue
        if not songs:
            errors.append(f"category {category!r}: is empty")
        for index, song in enumerate(songs, start=1):
            label = f"category {category!r}, song {index}"
            if isinstance(song, dict) and isinstance(song.get("title"), str):
                label += f" ({song['title']!r})"
            song_errors, song_warnings = validate_song(song)
            errors.extend(f"{label}: {message}" for message in song_errors)
            warnings.extend(f"{label}: {message}" for message in song_warnings)
    return errors, warnings


def main(argv: list[str]) -> int:
    if argv:
        paths = [Path(arg) for arg in argv]
    else:
        paths = sorted(p for p in SONG_BOOK_DIR.glob("*.json") if p.name not in SKIP)

    failed = 0
    warned = 0
    total_songs = 0
    for path in paths:
        errors, warnings = validate_book(path)
        warned += bool(warnings)
        if warnings:
            print(f"warn {path.name} ({len(warnings)} warning(s))")
            for warning in warnings:
                print(f"     - {warning}")
        if not errors:
            try:
                book = json.loads(
                    path.read_text(encoding="utf-8"),
                    object_pairs_hook=no_duplicate_keys,
                )
            except (OSError, json.JSONDecodeError, DuplicateKeyError):
                book = {}
            total_songs += sum(
                len(songs) for songs in book.values() if isinstance(songs, list)
            )
            print(f"ok   {path.name}")
            continue
        failed += 1
        print(f"FAIL {path.name} ({len(errors)} error(s))")
        for error in errors:
            print(f"     - {error}")

    print(
        f"\n{len(paths) - failed}/{len(paths)} books valid, "
        f"{warned} with warnings, {total_songs} songs checked"
    )
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
