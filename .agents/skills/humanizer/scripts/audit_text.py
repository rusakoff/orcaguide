#!/usr/bin/env python3
"""Audit Russian MDX prose. Adapted from Сценарист's polish-russian-text skill."""

from __future__ import annotations

import argparse
from collections import Counter
from dataclasses import asdict, dataclass
import json
from pathlib import Path
import re
import statistics
import sys
from typing import Iterable


WORD_RE = re.compile(r"[A-Za-zА-Яа-яЁё0-9]+(?:-[A-Za-zА-Яа-яЁё0-9]+)*")
SENTENCE_RE = re.compile(r"[^.!?…\n]+[.!?…]+", re.MULTILINE)
NUMBER_RE = re.compile(r"(?<![\w])\d{1,4}(?::\d{2})?(?:[.,]\d+)?")
QUOTE_RE = re.compile(r'"([^"\n]+)"|«([^»\n]+)»|“([^”\n]+)”')
FRONTMATTER_RE = re.compile(r"\A---[ \t]*\n.*?^(?:---|\.\.\.)[ \t]*$", re.M | re.S)
FENCE_RE = re.compile(
    r"^ {0,3}(?P<fence>(?P<marker>`|~)(?P=marker){2,})[^\n]*\n"
    r".*?(?:^ {0,3}(?P=fence)(?P=marker)*[ \t]*$|\Z)",
    re.M | re.S,
)
INLINE_CODE_RE = re.compile(r"(?<!`)(?P<ticks>`+)(?!`)[^\n]*?(?P=ticks)(?!`)")


@dataclass
class Issue:
    code: str
    severity: str
    line: int
    message: str
    excerpt: str


PATTERNS: tuple[tuple[str, re.Pattern[str], str], ...] = (
    (
        "assistant-artifact",
        re.compile(
            r"\b(?:надеюсь,? (?:это )?поможет|если хотите,? я могу|сообщите,? если|"
            r"могу продолжить|хотите,? (?:я )?(?:добавлю|покажу|приведу))\b",
            re.IGNORECASE,
        ),
        "Служебная фраза ассистента попала в публикацию.",
    ),
    (
        "signposting",
        re.compile(
            r"\b(?:давайте (?:разбер[её]мся|рассмотрим|погрузимся)|"
            r"разбер[её]м по порядку|вот что (?:нужно|важно) знать|без лишних слов)\b",
            re.IGNORECASE,
        ),
        "Текст анонсирует действие вместо того, чтобы сразу его выполнить.",
    ),
    (
        "inflated-significance",
        re.compile(
            r"\b(?:ярк(?:ое|им) свидетельств(?:о|ом)|знаковый момент|"
            r"подч[её]ркивает важность|играет (?:ключевую|решающую) роль|"
            r"оставил неизгладимый след)\b",
            re.IGNORECASE,
        ),
        "Возможное раздувание значимости без конкретного факта.",
    ),
    (
        "promotional-language",
        re.compile(
            r"\b(?:невероятн\w*|потрясающ\w*|впечатляющ\w*|"
            r"уникальн\w*|в самом сердце|богат\w+ культурн\w+ наследи\w*)\b",
            re.IGNORECASE,
        ),
        "Возможная рекламная или бездоказательно восторженная лексика.",
    ),
    (
        "vague-attribution",
        re.compile(
            r"\b(?:эксперты (?:считают|отмечают|говорят)|многие считают|"
            r"по мнению специалистов|исследования показывают|как известно)\b",
            re.IGNORECASE,
        ),
        "Расплывчатая ссылка на авторитет; нужен источник или прямое утверждение.",
    ),
    (
        "filler",
        re.compile(
            r"\b(?:важно отметить|следует отметить|в настоящее время|"
            r"на сегодняшний день|по сути дела|для того чтобы|"
            r"в связи с тем,? что|в конечном итоге)\b",
            re.IGNORECASE,
        ),
        "Фраза может быть короче и прямее.",
    ),
    (
        "negative-parallelism",
        re.compile(
            r"\bне (?:просто|только|столько)[^.!?\n]{0,100}?\b(?:а|но и)\b",
            re.IGNORECASE,
        ),
        "Шаблонная отрицательная параллель; попробуйте назвать мысль прямо.",
    ),
    (
        "authority-trope",
        re.compile(
            r"\b(?:главный вопрос|что действительно важно|в основе всего|"
            r"сердце проблемы|глубинная причина|на самом деле важно)\b",
            re.IGNORECASE,
        ),
        "Фраза изображает особую глубину; проверьте, добавляет ли она смысл.",
    ),
    (
        "copula-avoidance",
        re.compile(
            r"\b(?:выступает в качестве|представляет собой|"
            r"служит (?:примером|напоминанием|свидетельством))\b",
            re.IGNORECASE,
        ),
        "Сложную связку часто можно заменить простым глаголом.",
    ),
    (
        "generic-conclusion",
        re.compile(
            r"\b(?:будущее выглядит (?:светлым|многообещающим)|"
            r"впереди (?:нас )?жд[её]т|это только начало|"
            r"оста[её]тся надеяться|время покажет)\b",
            re.IGNORECASE,
        ),
        "Возможен общий финал без нового факта или авторской мысли.",
    ),
)


def read_text(path: str) -> str:
    if path == "-":
        return sys.stdin.read()
    return Path(path).read_text(encoding="utf-8")


def preserve_newlines(match: re.Match[str]) -> str:
    return "".join("\n" if char == "\n" else " " for char in match.group(0))


def mask_non_prose(text: str) -> str:
    masked = FRONTMATTER_RE.sub(preserve_newlines, text, count=1)
    masked = FENCE_RE.sub(preserve_newlines, masked)
    masked = INLINE_CODE_RE.sub(preserve_newlines, masked)
    return QUOTE_RE.sub(preserve_newlines, masked)


def line_number(text: str, offset: int) -> int:
    return text.count("\n", 0, offset) + 1


def excerpt(text: str, start: int, end: int, width: int = 110) -> str:
    left = max(0, start - width // 2)
    right = min(len(text), end + width // 2)
    value = re.sub(r"\s+", " ", text[left:right]).strip()
    if left:
        value = "…" + value
    if right < len(text):
        value += "…"
    return value


def add_issue(
    issues: list[Issue],
    text: str,
    code: str,
    severity: str,
    message: str,
    start: int,
    end: int,
) -> None:
    issues.append(
        Issue(
            code=code,
            severity=severity,
            line=line_number(text, start),
            message=message,
            excerpt=excerpt(text, start, end),
        )
    )


def pattern_issues(text: str, masked: str, strict: bool) -> list[Issue]:
    issues: list[Issue] = []
    for code, pattern, message in PATTERNS:
        for match in pattern.finditer(masked):
            add_issue(issues, text, code, "warning", message, match.start(), match.end())

    strict_severity = "error" if strict else "warning"
    hard_patterns = (
        ("long-dash", re.compile(r"[—–]"), "Найдено длинное тире строгого режима."),
        ("double-hyphen", re.compile(r"\s--\s"), "Двойной дефис используется как тире."),
        ("curly-quotes", re.compile(r"[“”]"), "Найдены фигурные английские кавычки."),
        (
            "emoji",
            re.compile(r"[\U0001F300-\U0001FAFF\U00002600-\U000027BF]"),
            "Найден эмодзи или декоративный символ.",
        ),
    )
    for code, pattern, message in hard_patterns:
        for match in pattern.finditer(masked):
            add_issue(
                issues,
                text,
                code,
                strict_severity,
                message,
                match.start(),
                match.end(),
            )

    inline_header = re.compile(r"(?m)^\s*[-*]\s+\*\*[^*\n]{2,60}:\*\*")
    for match in inline_header.finditer(masked):
        add_issue(
            issues,
            text,
            "inline-header-list",
            "warning",
            "Список с жирными мини-заголовками может быть шаблонным.",
            match.start(),
            match.end(),
        )
    return issues


def sentence_stats(text: str, masked: str) -> tuple[list[Issue], list[int]]:
    issues: list[Issue] = []
    sentences: list[tuple[re.Match[str], int]] = []
    for match in SENTENCE_RE.finditer(masked):
        count = len(WORD_RE.findall(match.group(0)))
        if count:
            sentences.append((match, count))

    counts = [count for _, count in sentences]
    for index in range(max(0, len(sentences) - 3)):
        window = sentences[index : index + 4]
        if len(window) == 4 and all(count <= 5 for _, count in window):
            first, last = window[0][0], window[-1][0]
            add_issue(
                issues,
                text,
                "staccato-run",
                "warning",
                "Четыре коротких предложения подряд создают постановочный ритм.",
                first.start(),
                last.end(),
            )
            break

    if len(counts) >= 8:
        mean = statistics.mean(counts)
        if mean and statistics.pstdev(counts) / mean < 0.20:
            issues.append(
                Issue(
                    code="uniform-rhythm",
                    severity="warning",
                    line=1,
                    message="Длина предложений необычно ровная; проверьте живой ритм.",
                    excerpt=f"Средняя длина: {mean:.1f} слова.",
                )
            )
    return issues, counts


def paragraph_issues(text: str, masked: str) -> list[Issue]:
    paragraphs = [
        part.strip()
        for part in re.split(r"\n\s*\n", masked)
        if part.strip() and not part.lstrip().startswith(("#", ">", "```"))
    ]
    starters: list[tuple[str, str]] = []
    for paragraph in paragraphs:
        words = WORD_RE.findall(paragraph)
        if words:
            starters.append((words[0].lower(), paragraph))
    counts = Counter(starter for starter, _ in starters)
    issues: list[Issue] = []
    for starter, count in counts.items():
        if count < 4 or starter in {"я", "он", "она", "мы", "в", "на", "и"}:
            continue
        paragraph = next(value for key, value in starters if key == starter)
        start = masked.find(paragraph)
        add_issue(
            issues,
            text,
            "repeated-paragraph-opener",
            "warning",
            f"{count} абзаца начинаются словом «{starter}».",
            start,
            start + len(starter),
        )
    return issues


def source_issues(final: str, source: str) -> tuple[list[Issue], dict[str, object]]:
    issues: list[Issue] = []
    source_numbers = Counter(NUMBER_RE.findall(source))
    final_numbers = Counter(NUMBER_RE.findall(final))
    missing = sorted((source_numbers - final_numbers).elements())
    added = sorted((final_numbers - source_numbers).elements())

    if missing:
        issues.append(
            Issue(
                code="missing-numeric-anchors",
                severity="warning",
                line=1,
                message="Из чистовика исчезли числа или временные метки из исходника.",
                excerpt=", ".join(missing[:20]),
            )
        )
    if added:
        issues.append(
            Issue(
                code="new-numeric-anchors",
                severity="warning",
                line=1,
                message="В чистовике появились новые числа; проверьте намеренность коррекции.",
                excerpt=", ".join(added[:20]),
            )
        )

    source_words = len(WORD_RE.findall(source))
    final_words = len(WORD_RE.findall(final))
    ratio = final_words / source_words if source_words else 1.0
    if ratio < 0.70 or ratio > 1.50:
        issues.append(
            Issue(
                code="large-length-change",
                severity="warning",
                line=1,
                message="Объём изменился сильнее обычной редакторской правки.",
                excerpt=f"Исходник: {source_words}; чистовик: {final_words}; коэффициент: {ratio:.2f}.",
            )
        )

    source_quotes = len(QUOTE_RE.findall(source))
    final_quotes = len(QUOTE_RE.findall(final))
    if final_quotes < source_quotes:
        issues.append(
            Issue(
                code="fewer-quotes",
                severity="warning",
                line=1,
                message="В чистовике стало меньше цитат или реплик; проверьте потери.",
                excerpt=f"Исходник: {source_quotes}; чистовик: {final_quotes}.",
            )
        )

    return issues, {
        "missing_numbers": missing,
        "new_numbers": added,
        "source_words": source_words,
        "final_words": final_words,
        "length_ratio": round(ratio, 3),
        "source_quotes": source_quotes,
        "final_quotes": final_quotes,
    }


def sort_issues(issues: Iterable[Issue]) -> list[Issue]:
    rank = {"error": 0, "warning": 1}
    return sorted(issues, key=lambda item: (rank.get(item.severity, 9), item.line, item.code))


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Audit Russian prose for deterministic style issues."
    )
    parser.add_argument("file", help="UTF-8 text/Markdown path, or - for stdin")
    parser.add_argument("--source", help="Optional source text for anchor comparison")
    parser.add_argument("--strict-humanizer", action="store_true")
    parser.add_argument("--fail-on-warnings", action="store_true")
    parser.add_argument("--json", action="store_true", dest="as_json")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    text = read_text(args.file)
    masked = mask_non_prose(text)

    issues = pattern_issues(text, masked, args.strict_humanizer)
    rhythm_issues, sentence_lengths = sentence_stats(text, masked)
    issues.extend(rhythm_issues)
    issues.extend(paragraph_issues(text, masked))

    comparison: dict[str, object] | None = None
    if args.source:
        compare_issues, comparison = source_issues(text, read_text(args.source))
        issues.extend(compare_issues)

    issues = sort_issues(issues)
    error_count = sum(issue.severity == "error" for issue in issues)
    warning_count = sum(issue.severity == "warning" for issue in issues)
    result = {
        "summary": {
            "errors": error_count,
            "warnings": warning_count,
            "words": len(WORD_RE.findall(text)),
            "sentences": len(sentence_lengths),
        },
        "issues": [asdict(issue) for issue in issues],
        "comparison": comparison,
    }

    if args.as_json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        summary = result["summary"]
        print(
            f"Audit: {summary['errors']} errors, {summary['warnings']} warnings, "
            f"{summary['words']} words, {summary['sentences']} sentences"
        )
        for issue in issues:
            print(
                f"{issue.severity.upper()} {issue.code} line {issue.line}: "
                f"{issue.message} [{issue.excerpt}]"
            )

    if error_count or (args.fail_on_warnings and warning_count):
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
