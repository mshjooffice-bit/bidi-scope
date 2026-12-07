#!/usr/bin/env python3
"""Offline directional-control policy check for plain text and JSON values."""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import sys
import unicodedata

VERSION = '0.1.0'
MAX_BYTES = 1024 * 1024
MAX_DEPTH = 125
MAX_POINTER = 512
OPEN_ISOLATE = {'\u2066', '\u2067', '\u2068'}
OPEN_EMBED = {'\u202a', '\u202b', '\u202d', '\u202e'}
OVERRIDE = {'\u202d', '\u202e'}


class InputError(ValueError):
    pass


def check_text(value, *, forbid_embeddings=False):
    """Yield (rule, zero-based code point offset, code point). No text values."""
    stack = []
    for i, ch in enumerate(value):
        if ch in OPEN_ISOLATE or ch in OPEN_EMBED:
            if len(stack) >= MAX_DEPTH:
                raise InputError('directional scope nesting exceeds policy limit')
            stack.append((ch, i))
            if ch in OVERRIDE:
                yield 'directional-override', i, ch
            elif forbid_embeddings and ch in OPEN_EMBED:
                yield 'legacy-embedding', i, ch
        elif ch == '\u202c':  # PDF never closes an isolate.
            if stack and stack[-1][0] in OPEN_EMBED:
                stack.pop()
            else:
                yield 'unmatched-pdf', i, ch
        elif ch == '\u2069':  # PDI terminates embeddings inside the isolate.
            j = len(stack) - 1
            while j >= 0 and stack[j][0] not in OPEN_ISOLATE:
                j -= 1
            if j < 0:
                yield 'unmatched-pdi', i, ch
            else:
                for opener, offset in stack[j+1:]:
                    yield 'implicit-embedding-close', offset, opener
                del stack[j:]
        elif unicodedata.bidirectional(ch) == 'B':
            for opener, offset in stack:
                yield 'unclosed-scope', offset, opener
            stack.clear()
    for opener, offset in stack:
        yield 'unclosed-scope', offset, opener


def unique_object(pairs):
    out = {}
    for k, v in pairs:
        if k in out:
            raise InputError('duplicate JSON member name')
        out[k] = v
    return out


def reject_constant(_):
    raise InputError('non-standard JSON numeric constant')


def strings(node, path=''):
    if len(path) > MAX_POINTER:
        raise InputError('JSON pointer exceeds 512 code points')
    if isinstance(node, str):
        yield path, node
    elif isinstance(node, dict):
        for key, value in node.items():
            yield from strings(value, path + '/' + key.replace('~', '~0').replace('/', '~1'))
    elif isinstance(node, list):
        for index, value in enumerate(node):
            yield from strings(value, path + '/' + str(index))


def audit(raw, *, mode='text', max_findings=1000, forbid_embeddings=False):
    if len(raw) > MAX_BYTES:
        raise InputError('input exceeds 1 MiB limit')
    if not isinstance(max_findings, int) or not 1 <= max_findings <= 10000:
        raise InputError('max findings must be 1..10000')
    try:
        content = raw.decode('utf-8-sig', errors='strict')
        if mode == 'json':
            node = json.loads(content, object_pairs_hook=unique_object,
                              parse_constant=reject_constant,
                              parse_int=lambda _: None, parse_float=lambda _: None)
            items = strings(node)
        elif mode == 'text':
            items = iter([('', content)])
        else:
            raise InputError('unsupported mode')
        findings = []
        count = 0
        checked = 0
        for pointer, value in items:
            checked += 1
            for rule, offset, ch in check_text(value, forbid_embeddings=forbid_embeddings):
                count += 1
                if len(findings) < max_findings:
                    findings.append({'rule': rule, 'pointer': pointer, 'offset': offset,
                                     'codepoint': f'U+{ord(ch):04X}'})
        return {'schema_version': 1, 'complete': True, 'mode': mode,
                'strings_checked': checked, 'finding_count': count,
                'omitted_findings': count - len(findings), 'findings': findings}
    except UnicodeDecodeError as exc:
        raise InputError('invalid UTF-8 input') from exc
    except json.JSONDecodeError as exc:
        raise InputError(f'invalid JSON at line {exc.lineno}, column {exc.colno}') from exc
    except RecursionError as exc:
        raise InputError('JSON nesting exceeds interpreter limit') from exc


def read_input(path):
    if path == '-':
        return sys.stdin.buffer.read(MAX_BYTES + 1)
    p = Path(path)
    if not p.is_file():
        raise InputError('input is not a regular file')
    with p.open('rb') as f:
        return f.read(MAX_BYTES + 1)


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('file', help='UTF-8 file or - for stdin')
    p.add_argument('--mode', choices=['auto', 'text', 'json'], default='auto')
    p.add_argument('--json', action='store_true', help='emit machine-readable report')
    p.add_argument('--forbid-embeddings', action='store_true', help='also flag LRE and RLE')
    p.add_argument('--max-findings', type=int, default=1000)
    p.add_argument('--version', action='version', version=VERSION)
    args = p.parse_args(argv)
    mode = args.mode
    if mode == 'auto':
        mode = 'json' if args.file.lower().endswith('.json') else 'text'
    try:
        report = audit(read_input(args.file), mode=mode, max_findings=args.max_findings,
                       forbid_embeddings=args.forbid_embeddings)
    except (InputError, OSError) as exc:
        message = str(exc) if isinstance(exc, InputError) else 'could not read input'
        if args.json:
            print(json.dumps({'schema_version': 1, 'complete': False, 'error': message}))
        else:
            print('ERROR: ' + message, file=sys.stderr)
        return 2
    if args.json:
        print(json.dumps(report, ensure_ascii=True, indent=2))
    else:
        for f in report['findings']:
            pointer = json.dumps(f['pointer'], ensure_ascii=True)
            print(f"{f['rule']} at {pointer} offset {f['offset']} ({f['codepoint']})")
        print(f"Checked {report['strings_checked']} string(s); {report['finding_count']} finding(s); "
              f"{report['omitted_findings']} omitted.")
    return 1 if report['finding_count'] else 0


if __name__ == '__main__':
    raise SystemExit(main())
