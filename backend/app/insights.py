"""Team insight helpers: turn numbers into short, evidence-based sentences (team-design T1–T8).

A control tower page opens with a briefing: one headline sentence and 3–5 insights. Each insight
says what it is (a number against a limit or the previous period), why (the change behind it), and
what to do, and points at the widget that proves it. Domains compute the numbers; the builders
below write the sentences, so every product words the same finding the same way and the briefing
is computed on the server and tested.

    found = [
        limit_insight(key="budget-agt-05", name="견적서 초안 작성기", used=1136.2, limit=800, previous=438.5,
                      cause=event_text(day, "견적 자동화 batch 배포"), action="...", evidence="widget-agents"),
        rate_insight(key="errors-agt-08", name="고객 응대 봇", count=1312, total=38600, limit=0.02, ...),
        saving_insight(key="saving-agt-03", name="코드 마이그레이션 agent", now=344.2, before=601.3, ...),
    ]
    insights = rank([item for item in found if item is not None])
    BriefingRead(headline=headline(30, total, previous_total, insights), insights=insights)

Builders return None when there is nothing to say, so call them for every row and keep the rest.
"""

from __future__ import annotations

import datetime as dt
from collections.abc import Iterable, Sequence
from dataclasses import dataclass
from typing import Literal, Protocol, TypeVar

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

InsightSeverity = Literal["alert", "warn", "good", "info"]
Level = Literal["alert", "warn", "ok"]

#: Briefing order (T3): risks first, then what went well, then context.
SEVERITY_ORDER: dict[str, int] = {"alert": 0, "warn": 1, "ok": 2, "good": 2, "info": 3}
SEVERITY_WORDS: dict[str, str] = {"alert": "위험", "warn": "주의", "ok": "정상", "good": "개선", "info": "참고"}


class _ApiModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class InsightRead(_ApiModel):
    """One briefing insight (T2). `evidence` is the id of the widget that shows the proof."""

    id: str
    severity: InsightSeverity
    title: str
    detail: str
    cause: str | None = None
    action: str | None = None
    evidence: str | None = None
    #: Sort key inside a severity: how far past its line (1.42 = 142% of the limit). Larger first.
    impact: float = 0.0


class BriefingRead(_ApiModel):
    """The top band of a control tower: one headline sentence and the ranked insights."""

    headline: str
    insights: list[InsightRead]


# --- Comparison and levels --------------------------------------------------------------------


@dataclass(frozen=True)
class Change:
    current: float
    previous: float
    delta: float
    #: (current - previous) / previous; None when there is no baseline (previous is 0).
    ratio: float | None


def change(current: float, previous: float) -> Change:
    delta = current - previous
    return Change(current, previous, delta, delta / abs(previous) if previous else None)


def ratio_of(part: float, whole: float) -> float | None:
    """part / whole, or None when whole is 0 (no data is not 0%)."""
    return part / whole if whole else None


def level(value: float | None, *, warn: float | None, alert: float) -> Level:
    """"alert" above `alert`, "warn" above `warn`, else "ok". None (no data) is "ok"."""
    if value is None:
        return "ok"
    if value > alert:
        return "alert"
    if warn is not None and value > warn:
        return "warn"
    return "ok"


def worst(*levels: Level) -> Level:
    """The most severe of several levels: worst("ok", "warn") == "warn"."""
    return min(levels, key=lambda value: SEVERITY_ORDER[value], default="ok")


# --- Ranking ----------------------------------------------------------------------------------


class _Ranked(Protocol):
    @property
    def severity(self) -> str: ...

    @property
    def impact(self) -> float: ...


R = TypeVar("R", bound=_Ranked)


def rank(items: Sequence[R], *, limit: int | None = 5) -> list[R]:
    """Severity first (위험 → 주의 → 개선 → 참고), larger impact first inside a severity."""
    ordered = sorted(items, key=lambda item: (SEVERITY_ORDER.get(item.severity, 9), -item.impact))
    return ordered if limit is None else ordered[:limit]


def count_by_severity(items: Iterable[_Ranked]) -> dict[str, int]:
    counts = dict.fromkeys(("alert", "warn", "good", "info"), 0)
    for item in items:
        counts[item.severity] = counts.get(item.severity, 0) + 1
    return counts


# --- Wording (T8): numbers in sentences use the same formats as the widgets ---------------------


def pct(ratio: float | None, digits: int = 1) -> str:
    """0.183 → "18.3%"."""
    return "—" if ratio is None else f"{ratio * 100:.{digits}f}%"


def change_words(ratio: float | None, *, up: str = "증가", down: str = "감소", digits: int = 1) -> str:
    """0.183 → "18.3% 증가". Without a baseline: "비교 기준 없음"."""
    if ratio is None:
        return "비교 기준 없음"
    if round(abs(ratio) * 100, digits) == 0:
        return "변화 없음"
    return f"{abs(ratio) * 100:.{digits}f}% {up if ratio > 0 else down}"


def usd(value: float) -> str:
    """1234.4 → "$1,234", 12.34 → "$12.34" (same as formatUsd in the UI kit)."""
    sign = "-" if value < 0 else ""
    amount = abs(value)
    return f"{sign}${amount:,.0f}" if amount >= 100 else f"{sign}${amount:,.2f}"


def day(value: dt.date) -> str:
    """2026-11-24 → "11/24"."""
    return f"{value.month:02d}/{value.day:02d}"


def event_text(date: dt.date | None, note: str | None) -> str | None:
    """The "why" of an insight: (2026-11-09, "견적 자동화 batch 배포") → "11/09 견적 자동화 batch 배포"."""
    if not note:
        return None
    return f"{day(date)} {note}" if date else note


def josa(word: str, pair: tuple[str, str] = ("은", "는")) -> str:
    """Word plus the particle that fits its last Hangul syllable: "영업은", "재무는", "봇이", "agent가".

    Pairs: ("은", "는"), ("이", "가"), ("을", "를"), ("과", "와"). Text without Hangul takes the second form.
    """
    for char in reversed(word):
        code = ord(char) - 0xAC00
        if 0 <= code < 11172:
            return word + (pair[0] if code % 28 else pair[1])
    return word + pair[1]


# --- Insight builders (T3) --------------------------------------------------------------------


def limit_insight(
    *,
    key: str,
    name: str,
    used: float,
    limit: float,
    previous: float | None = None,
    cause: str | None,
    action: str,
    evidence: str,
    warn_at: float = 0.9,
) -> InsightRead | None:
    """Spend against a limit (예산): 위험 above 100%, 주의 above `warn_at`, otherwise None.

    title  "견적서 초안 작성기 비용이 예산의 142.0%"
    detail "$1,136 / 예산 $800. 직전 30일보다 159.1% 증가."
    """
    used_ratio = ratio_of(used, limit)
    severity = level(used_ratio, warn=warn_at, alert=1.0)
    if severity == "ok" or used_ratio is None:
        return None
    detail = f"{usd(used)} / 예산 {usd(limit)}."
    if previous is not None:
        detail += f" 직전 30일보다 {change_words(change(used, previous).ratio)}."
    return InsightRead(
        id=key,
        severity=severity,
        title=f"{name} 비용이 예산의 {pct(used_ratio)}",
        detail=detail,
        cause=cause,
        action=action,
        evidence=evidence,
        impact=used_ratio,
    )


def rate_insight(
    *,
    key: str,
    name: str,
    count: int,
    total: int,
    limit: float,
    cause: str | None,
    action: str,
    evidence: str,
    noun: str = "오류율",
    unit: str = "요청",
) -> InsightRead | None:
    """A rate above its line (오류율 2%): 위험, otherwise None.

    title  "고객 응대 봇 오류율 3.4%"
    detail "기준 2%를 넘었습니다. 요청 38,600건 중 1,312건 실패."
    """
    rate = ratio_of(count, total)
    if rate is None or rate <= limit:
        return None
    return InsightRead(
        id=key,
        severity="alert",
        title=f"{name} {noun} {pct(rate)}",
        detail=f"기준 {pct(limit, 0)}를 넘었습니다. {unit} {total:,}건 중 {count:,}건 실패.",
        cause=cause,
        action=action,
        evidence=evidence,
        impact=rate / limit,
    )


def saving_insight(
    *,
    key: str,
    name: str,
    now: float,
    before: float,
    cause: str | None,
    action: str,
    evidence: str,
    min_drop: float = 0.3,
) -> InsightRead | None:
    """Cost that fell by `min_drop` or more against the previous period: 개선, otherwise None.

    title  "코드 마이그레이션 agent 비용 42.8% 감소"
    detail "직전 30일 $601 → 이번 30일 $344, $257 절약."
    """
    moved = change(now, before)
    if moved.ratio is None or -moved.ratio < min_drop:
        return None
    return InsightRead(
        id=key,
        severity="good",
        title=f"{name} 비용 {change_words(moved.ratio)}",
        detail=f"직전 30일 {usd(before)} → 이번 30일 {usd(now)}, {usd(-moved.delta)} 절약.",
        cause=cause,
        action=action,
        evidence=evidence,
        impact=-moved.ratio,
    )


def headline(days: int, total: float, previous: float, insights: Sequence[InsightRead]) -> str:
    """One sentence for the whole period: total, change, how many things need action, and the first one.

    "최근 30일 비용 $6,941, 직전 30일보다 12.8% 증가. 지금 조치할 일 3건, 가장 급한 일: 고객 응대 봇 오류율 3.4%."
    """
    sentence = f"최근 {days}일 비용 {usd(total)}, 직전 {days}일보다 {change_words(change(total, previous).ratio)}."
    urgent = [item for item in rank(insights, limit=None) if item.severity in ("alert", "warn")]
    if not urgent:
        return f"{sentence} 지금 조치할 일은 없습니다."
    return f"{sentence} 지금 조치할 일 {len(urgent)}건, 가장 급한 일: {urgent[0].title}."
