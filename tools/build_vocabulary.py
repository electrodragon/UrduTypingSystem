#!/usr/bin/env python3
"""Build the Urdu hint vocabulary from ledger databases.

Reads every ledger database found in the given project directories - the
current ``data/*.db`` files as well as every old database version that is
still stored in each repository's git history - and writes a JavaScript
module with the most common words and the words that follow them.

The generated file contains personal ledger data, so it is written into the
build copy only and never committed to the public typing-system repository.
"""
import argparse
import json
import re
import sqlite3
import subprocess
import tempfile
from collections import Counter, defaultdict
from pathlib import Path

# Urdu punctuation, diacritics and tatweel that should not stick to a word.
STRIP_CHARS = '۔،؟؛:!.,،؛؟«»()[]{}"\'`ـ'
DIACRITICS = re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]')
URDU_LETTER = re.compile('[\u0600-\u06ff]')
MAX_WORDS = 6000
MAX_NEXT_WORDS = 12


def clean_word(raw):
    word = DIACRITICS.sub('', raw.strip())
    word = word.strip(STRIP_CHARS)
    if len(word) < 2 or not URDU_LETTER.search(word):
        return None
    return word


def tokens(text):
    for raw in re.split(r'[\s۔،؟؛]+', text or ''):
        word = clean_word(raw)
        if word:
            yield word


def read_db(path):
    """Return the desc_ur strings of a ledger database (empty on any error)."""
    try:
        conn = sqlite3.connect(f'file:{path}?mode=ro', uri=True)
        columns = [row[1] for row in conn.execute('PRAGMA table_info(transactions)')]
        texts = []
        if 'desc_ur' in columns:
            texts = [row[0] for row in conn.execute('SELECT desc_ur FROM transactions')]
        conn.close()
        return texts
    except sqlite3.Error:
        return []


def history_db_blobs(repo):
    """Yield (sha, path) for every database blob in the repository history."""
    try:
        out = subprocess.run(
            ['git', '-C', str(repo), 'rev-list', '--all', '--objects'],
            capture_output=True, text=True, check=True,
        ).stdout
    except (subprocess.CalledProcessError, FileNotFoundError):
        return

    for line in out.splitlines():
        parts = line.split(maxsplit=1)
        if len(parts) != 2:
            continue
        sha, path = parts
        if path.endswith('.db') or path.endswith('.backup'):
            yield sha, path


def read_history_db(repo, sha):
    data = subprocess.run(
        ['git', '-C', str(repo), 'cat-file', 'blob', sha],
        capture_output=True, check=True,
    ).stdout
    with tempfile.NamedTemporaryFile(suffix='.db', delete=False) as tmp:
        tmp.write(data)
        tmp_path = tmp.name
    try:
        return read_db(tmp_path)
    finally:
        Path(tmp_path).unlink(missing_ok=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('ledger_dirs', nargs='+', help='ledger project directories')
    parser.add_argument('--out', required=True, help='vocabulary.js output path')
    args = parser.parse_args()

    word_counts = Counter()
    next_counts = defaultdict(Counter)
    seen_blobs = set()
    db_count = 0

    for ledger_dir in args.ledger_dirs:
        root = Path(ledger_dir).resolve()
        if not root.is_dir():
            continue

        texts = []
        for pattern in ('data/*.db', 'data/*.backup', '*.db', '*.backup'):
            for db_file in root.glob(pattern):
                db_count += 1
                texts += read_db(db_file)

        if (root / '.git').exists():
            for sha, _path in history_db_blobs(root):
                if sha in seen_blobs:
                    continue
                seen_blobs.add(sha)
                db_count += 1
                texts += read_history_db(root, sha)

        for text in texts:
            words = list(tokens(text))
            word_counts.update(words)
            for first, second in zip(words, words[1:]):
                next_counts[first][second] += 1

    words = [word for word, _count in word_counts.most_common(MAX_WORDS)]
    next_words = {
        word: [nxt for nxt, _count in counter.most_common(MAX_NEXT_WORDS)]
        for word, counter in next_counts.items()
        if word in word_counts
    }

    payload = {'words': words, 'next': next_words}
    out_path = Path(args.out)
    out_path.write_text(
        '// Generated from the family ledgers - personal data, do not commit.\n'
        f'export const vocabulary = {json.dumps(payload, ensure_ascii=False, indent=4)};\n',
        encoding='utf-8',
    )
    print(f'Read {db_count} database files: {len(words)} words, {len(next_words)} next-word entries -> {out_path}')


if __name__ == '__main__':
    main()
