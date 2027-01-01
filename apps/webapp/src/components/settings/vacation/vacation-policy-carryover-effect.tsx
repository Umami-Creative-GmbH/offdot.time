"use client";

import { IconAlertTriangle, IconGavel, IconInfoCircle } from "@tabler/icons-react";
import { useTranslate } from "@tolgee/react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { leaveProtection } from "@/lib/absences/earning-year-leave";
import { cn } from "@/lib/utils";
import type { VacationPolicyExpiryClassificationValue } from "./vacation-policy-expiry-classification";

type Classification = VacationPolicyExpiryClassificationValue | null;

/**
 * How the designation treats the policy's extra days, as the year-end carryover reads it (Absences
 * ADR 0006). Extra days are the only ones whose treatment differs in all four cases, so this one
 * value tells whether switch, cap and deadline apply to all days, to extra days only or to none.
 */
const carryoverTreatment = (classification: Classification) =>
	leaveProtection("extra", classification ?? undefined);

/**
 * Says next to the carryover settings of a policy when they don't (fully) take effect (#2483).
 * Renders nothing under the policy's own terms, where they apply as entered.
 */
export function CarryoverEffectHint({
	id,
	classification,
	onDesignate,
}: {
	id: string;
	/** Null while unclassified, as every new policy is. */
	classification: Classification;
	/** Opens the designation; without it the hint says where to find it. */
	onDesignate?: () => void;
}) {
	const { t } = useTranslate();

	switch (carryoverTreatment(classification)) {
		case "policy_terms":
			return null;
		case "separate_terms":
			return (
				<HintBox
					id={id}
					title={t(
						"settings.vacation.carryoverEffect.extraDaysTitle",
						"These carryover settings apply to extra days only",
					)}
				>
					<p>
						{t(
							"settings.vacation.carryoverEffect.extraDaysDescription",
							'Extra days are the vacation days above this policy\'s "Statutory Minimum Days". Unused statutory days carry over in full, even when "Allow Carryover" is off. "Max Carryover Days" and "Carryover Expiry" are not applied to them.',
						)}
					</p>
					<DesignatedNote />
				</HintBox>
			);
		case "german_protection":
			return (
				<HintBox
					id={id}
					title={t(
						"settings.vacation.carryoverEffect.germanTitle",
						"These carryover settings have no effect on this policy",
					)}
				>
					<AllDaysCarryOver />
					<DesignatedNote />
				</HintBox>
			);
		case "unclassified":
			return (
				<HintBox
					id={id}
					attention
					title={t(
						"settings.vacation.carryoverEffect.unclassifiedTitle",
						"These carryover settings have no effect yet",
					)}
				>
					<AllDaysCarryOver />
					<p>
						{onDesignate
							? t(
									"settings.vacation.carryoverEffect.designateFirst",
									"First decide which leave-expiry rules apply to this policy.",
								)
							: t(
									"settings.vacation.carryoverEffect.designateAfterSaving",
									'Once the policy is saved, open its menu in the policies table and choose "Designate leave-expiry rules".',
								)}{" "}
						{t(
							"settings.vacation.carryoverEffect.designationDecides",
							"Your choice decides whether these settings apply to all days, only to the days above the statutory minimum, or not at all. You cannot change it later.",
						)}
					</p>
					{onDesignate ? (
						<Button type="button" variant="outline" size="sm" onClick={onDesignate}>
							<IconGavel aria-hidden="true" className="size-4" />
							{t("vacation.policies.classify-expiry", "Designate leave-expiry rules")}
						</Button>
					) : null}
				</HintBox>
			);
	}
}

/** What a policy carries over at year-end, never a switch or cap its designation leaves without effect. */
export function CarryoverSummary({
	classification,
	allowCarryover,
	maxCarryoverDays,
}: {
	classification: Classification;
	allowCarryover: boolean;
	maxCarryoverDays: string | null;
}) {
	const { t } = useTranslate();

	switch (carryoverTreatment(classification)) {
		case "policy_terms":
			return allowCarryover ? (
				<Badge variant="outline">
					{maxCarryoverDays
						? t("vacation.policies.max-days", "Max {days} days", { days: maxCarryoverDays })
						: t("vacation.policies.unlimited", "Unlimited")}
				</Badge>
			) : (
				<span className="text-muted-foreground text-sm">{t("vacation.policies.none", "None")}</span>
			);
		case "separate_terms":
			return (
				<div className="space-y-0.5 text-sm">
					<p>{t("vacation.policies.statutory-days-all", "Statutory days: all")}</p>
					<p>
						{!allowCarryover
							? t("vacation.policies.extra-days-none", "Extra days: none")
							: maxCarryoverDays
								? t("vacation.policies.extra-days-max", "Extra days: max {days}", {
										days: maxCarryoverDays,
									})
								: t("vacation.policies.extra-days-all", "Extra days: all")}
					</p>
				</div>
			);
		case "german_protection":
		case "unclassified":
			return (
				<div className="max-w-52 space-y-0.5 whitespace-normal">
					<p className="text-sm">{t("vacation.policies.all-unused-days", "All unused days")}</p>
					<p className="text-xs text-muted-foreground">
						{t(
							"vacation.policies.carryover-settings-not-applied",
							'Carryover settings not applied, see "Leave expiry"',
						)}
					</p>
				</div>
			);
	}
}

function AllDaysCarryOver() {
	const { t } = useTranslate();
	return (
		<p>
			{t(
				"settings.vacation.carryoverEffect.allDaysCarryOver",
				'All unused days carry over to the next year, even when "Allow Carryover" is off. "Max Carryover Days" and "Carryover Expiry" are not applied.',
			)}
		</p>
	);
}

function DesignatedNote() {
	const { t } = useTranslate();
	return (
		<p>
			{t(
				"settings.vacation.carryoverEffect.designated",
				"This follows from the leave-expiry rules designated for this policy. They cannot be changed.",
			)}
		</p>
	);
}

function HintBox({
	id,
	title,
	attention = false,
	children,
}: {
	id: string;
	title: string;
	/** The admin still has a decision to make. */
	attention?: boolean;
	children: ReactNode;
}) {
	const Icon = attention ? IconAlertTriangle : IconInfoCircle;
	return (
		<div
			id={id}
			role="note"
			className={cn(
				"flex items-start gap-3 rounded-lg border bg-muted/40 p-4 text-sm",
				attention && "border-amber-500/50",
			)}
		>
			<Icon
				aria-hidden="true"
				className={cn(
					"mt-0.5 size-4 shrink-0 text-muted-foreground",
					attention && "text-amber-700 dark:text-amber-400",
				)}
			/>
			<div className="min-w-0 space-y-2 text-muted-foreground">
				<p className="font-medium text-foreground">{title}</p>
				{children}
			</div>
		</div>
	);
}
