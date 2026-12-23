// Layout and page
export { AppShell } from './AppShell';
export type { AppShellProps } from './AppShell';
export { PageHeader } from './PageHeader';
export type { PageHeaderProps } from './PageHeader';
export { SplitLayout } from './SplitLayout';
export type { SplitLayoutProps } from './SplitLayout';
export { Card } from './Card';
export type { CardProps } from './Card';

// Controls
export { Button } from './Button';
export type { ButtonProps, ButtonVariant } from './Button';
export { SelectField, TextAreaField, TextField } from './Fields';
export type { SelectFieldProps, SelectOption, TextAreaFieldProps, TextFieldProps } from './Fields';
export { SegmentedControl } from './SegmentedControl';
export type { SegmentedControlProps, SegmentedOption } from './SegmentedControl';

// States and labels
export { Skeleton } from './Skeleton';
export type { SkeletonProps } from './Skeleton';
export { StatusMessage } from './StatusMessage';
export type { StatusKind, StatusMessageProps } from './StatusMessage';
export { Tag } from './Tag';
export type { TagProps } from './Tag';
export { SeverityBadge } from './SeverityBadge';
export type { SeverityBadgeProps } from './SeverityBadge';
export { Stat, StatGroup } from './Stats';
export type { StatGroupProps, StatProps } from './Stats';

// Dashboard
export { TemplateBar } from './TemplateBar';
export type { TemplateBarProps } from './TemplateBar';
export { Widget, WidgetGroup } from './Widget';
export type { WidgetGroupProps, WidgetProps, WidgetSpan, WidgetState } from './Widget';
export { QueryValue, Sparkline } from './QueryValue';
export type { QueryValueProps, SparklineProps } from './QueryValue';
export { Timeseries, axisTicks, niceStep } from './Timeseries';
export type { TimeseriesEvent, TimeseriesKind, TimeseriesProps, TimeseriesSeries, TimeseriesThreshold } from './Timeseries';
export { TopList } from './TopList';
export type { TopListItem, TopListProps } from './TopList';
export { DataTable } from './DataTable';
export type { DataTableColumn, DataTableProps } from './DataTable';
export { DashboardCursorProvider, useSyncedCursor } from './cursor';

// Control tower: briefing, actions, change events (team-design T1–T8)
export { Briefing, InsightBadge, InsightCard, INSIGHT_LABELS } from './Briefing';
export type { BriefingProps, Insight, InsightBadgeProps, InsightCardProps, InsightSeverity } from './Briefing';
export { Blueprint, groupBlueprint } from './Blueprint';
export type { BlueprintNode, BlueprintProps, BlueprintTitleBlock } from './Blueprint';
export { ActionList } from './ActionList';
export type { ActionItem, ActionListProps } from './ActionList';
export { EventStream } from './EventStream';
export type { ChangeEvent, EventStreamProps } from './EventStream';

// Formatting and thresholds
export { changeBetween, formatCompact, formatDay, formatInteger, formatPercent, formatUsd } from './format';
export type { Change } from './format';
export { SEVERITY_LABELS, SEVERITY_RANK, severityOf } from './severity';
export type { Severity, Thresholds } from './severity';

export { STANDARD_LABEL, TEAM_STANDARD } from './standard';
