/* @vitest-environment jsdom */

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
	getVacationPolicies,
	updateVacationPolicy,
} from "@/app/[locale]/(app)/settings/vacation/actions";
import { classifyVacationPolicyExpiryRules } from "@/app/[locale]/(app)/settings/vacation/expiry-classification-actions";
import { VacationPoliciesTable } from "./vacation-policies-table";
import type { VacationPolicyExpiryClassificationValue } from "./vacation-policy-expiry-classification";

vi.mock("@tolgee/react", () => ({
	useTranslate: () => ({
		t: (_key: string, fallback: string, params: Record<string, unknown> = {}) =>
			fallback.replace(/\{(\w+)\}/g, (_match, name: string) => String(params[name])),
	}),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/app/[locale]/(app)/settings/vacation/actions", () => ({
	createVacationPolicy: vi.fn(),
	deleteVacationPolicy: vi.fn(),
	getVacationPolicies: vi.fn(),
	updateVacationPolicy: vi.fn(),
}));
vi.mock("@/app/[locale]/(app)/settings/vacation/expiry-classification-actions", () => ({
	classifyVacationPolicyExpiryRules: vi.fn(),
}));
vi.mock("./use-vacation-policy-history-context", () => ({
	useVacationPolicyHistoryContext: () => ({ data: { timezone: "Europe/Berlin" } }),
}));

const GERMAN = { expiryRules: "german", extraDaysSeparateTerms: false } as const;
const GERMAN_SEPARATE = { expiryRules: "german", extraDaysSeparateTerms: true } as const;
const POLICY_TERMS = { expiryRules: "policy_terms", extraDaysSeparateTerms: false } as const;

const OFF = { allowCarryover: false, maxCarryoverDays: null };
const MAX_5 = { allowCarryover: true, maxCarryoverDays: "5" };
const UNLIMITED = { allowCarryover: true, maxCarryoverDays: null };

beforeAll(() => {
	global.ResizeObserver = class ResizeObserver {
		observe() {}
		unobserve() {}
		disconnect() {}
	};
});
beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe("VacationPoliciesTable carryover (#2483)", () => {
	it.each([
		{ name: "unclassified", classification: null, carryover: OFF },
		{ name: "unclassified with a cap", classification: null, carryover: MAX_5 },
		{ name: "German rules", classification: GERMAN, carryover: OFF },
		{ name: "German rules with a cap", classification: GERMAN, carryover: MAX_5 },
	])("shows that all days carry over: $name", async ({ classification, carryover }) => {
		const row = await renderPolicy(classification, carryover);

		expect(row.getByText("All unused days")).toBeTruthy();
		expect(row.getByText('Carryover settings not applied, see "Leave expiry"')).toBeTruthy();
		expect(row.queryByText("None")).toBeNull();
		expect(row.queryByText("Max 5 days")).toBeNull();
	});

	it.each([
		{ carryover: OFF, extraDays: "Extra days: none" },
		{ carryover: MAX_5, extraDays: "Extra days: max 5" },
		{ carryover: UNLIMITED, extraDays: "Extra days: all" },
	])(
		"limits the settings to the extra days under separate terms: $extraDays",
		async ({ carryover, extraDays }) => {
			const row = await renderPolicy(GERMAN_SEPARATE, carryover);

			expect(row.getByText("Statutory days: all")).toBeTruthy();
			expect(row.getByText(extraDays)).toBeTruthy();
			expect(row.queryByText("None")).toBeNull();
			expect(row.queryByText("Max 5 days")).toBeNull();
		},
	);

	it.each([
		{ carryover: OFF, shown: "None" },
		{ carryover: MAX_5, shown: "Max 5 days" },
		{ carryover: UNLIMITED, shown: "Unlimited" },
	])("shows the settings as entered under policy terms: $shown", async ({ carryover, shown }) => {
		const row = await renderPolicy(POLICY_TERMS, carryover);

		expect(row.getByText(shown)).toBeTruthy();
		expect(row.queryByText("All unused days")).toBeNull();
		expect(row.queryByText(/not applied/)).toBeNull();
	});

	it("designates from the policy form without losing its unsaved changes", async () => {
		const user = userEvent.setup();
		vi.mocked(classifyVacationPolicyExpiryRules).mockResolvedValue({ success: true } as never);
		const row = await renderPolicy(null, OFF);
		await user.click(row.getByRole("button", { name: "Open menu: Standard" }));
		await user.click(await screen.findByRole("menuitem", { name: "Edit" }));
		const name = await screen.findByLabelText<HTMLInputElement>("Policy Name");
		await waitFor(() => expect(document.activeElement).toBe(name));
		await user.type(name, " 2027");

		await user.click(screen.getByRole("button", { name: "Designate leave-expiry rules" }));

		const designation = within(
			await screen.findByRole("dialog", { name: 'Leave rules for "Standard"' }),
		);
		expect(designation.getByText(/You cannot change the designation later\./)).toBeTruthy();
		expect(classifyVacationPolicyExpiryRules).not.toHaveBeenCalled();

		mockPolicies(GERMAN, OFF);
		await user.click(designation.getByRole("button", { name: "Designate rules" }));

		expect(
			await screen.findByText("These carryover settings have no effect on this policy"),
		).toBeTruthy();
		expect(screen.getByLabelText<HTMLInputElement>("Policy Name").value).toBe("Standard 2027");
		expect(updateVacationPolicy).not.toHaveBeenCalled();
	});
});

interface Carryover {
	allowCarryover: boolean;
	maxCarryoverDays: string | null;
}

function mockPolicies(
	expiryClassification: VacationPolicyExpiryClassificationValue | null,
	carryover: Carryover,
) {
	vi.mocked(getVacationPolicies).mockResolvedValue({
		success: true,
		data: [
			{
				id: "policy_1",
				name: "Standard",
				startDate: "2027-01-01",
				validUntil: null,
				isCompanyDefault: false,
				isActive: true,
				defaultAnnualDays: "30",
				accrualType: "annual",
				accrualStartMonth: 1,
				carryoverExpiryMonths: null,
				prorateInStartAndExitYear: true,
				statutoryMinimumDays: "20",
				...carryover,
				expiryClassification,
			},
		],
	} as never);
}

async function renderPolicy(
	expiryClassification: VacationPolicyExpiryClassificationValue | null,
	carryover: Carryover,
) {
	mockPolicies(expiryClassification, carryover);
	render(
		<QueryClientProvider
			client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
		>
			<VacationPoliciesTable organizationId="org_1" />
		</QueryClientProvider>,
	);
	return within(await screen.findByRole("row", { name: /Standard/ }));
}
