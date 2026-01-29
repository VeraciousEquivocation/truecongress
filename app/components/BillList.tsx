import { BillCard } from "./BillCard";

interface BillListProps {
  bills: Array<{ id: string; name: string; title?: string; category?: string }>;
  selections: Record<string, { agreement: boolean | undefined; weight: number }>;
  onSelectionChange: (billId: string, agreement: boolean | undefined, weight: number) => void;
}

export function BillList({ bills, selections, onSelectionChange }: BillListProps) {
  if (bills.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-slate-500 dark:text-slate-400">
          No bills available to display.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Your Positions
        </h2>
        <span className="text-sm text-slate-500 dark:text-slate-400">
          {bills.length} bill{bills.length !== 1 ? "s" : ""}
        </span>
      </div>
      <div className="space-y-3 max-h-[calc(100vh-16rem)] overflow-y-auto pr-1">
        {bills.map((bill) => {
          const selection = selections[bill.id] ?? { agreement: undefined, weight: 5 };
          return (
            <BillCard
              key={bill.id}
              bill={bill}
              agreement={selection.agreement}
              weight={selection.weight}
              onAgreementChange={(agree) =>
                onSelectionChange(bill.id, agree, selection.weight)
              }
              onWeightChange={(weight) =>
                onSelectionChange(bill.id, selection.agreement, weight)
              }
            />
          );
        })}
      </div>
    </div>
  );
}
