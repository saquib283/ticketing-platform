import { IPriceBreakdown } from "../../types/types";
import { Percent, TrendingUp, ArrowDown, ArrowUp } from "lucide-react";

interface PriceBreakdownProps {
    breakdown: IPriceBreakdown | null | undefined;
}

export default function PriceBreakdownDisplay({ breakdown }: PriceBreakdownProps) {

    if (!breakdown) {
        return <p className="text-sm text-gray-500 italic">Price breakdown not available.</p>;
    }

    const isAdjustedUp = breakdown.finalPrice > breakdown.basePrice;
    const isAdjustedDown = breakdown.finalPrice < breakdown.basePrice;

    const rules = [

        breakdown.breakdown?.time ? { key: 'time', data: breakdown.breakdown.time, label: 'Time Adjustment' } : null,
        breakdown.breakdown?.demand ? { key: 'demand', data: breakdown.breakdown.demand, label: 'Demand Adjustment' } : null,
        breakdown.breakdown?.inventory ? { key: 'inventory', data: breakdown.breakdown.inventory, label: 'Inventory Adjustment' } : null,
    ].filter(Boolean) as { key: string; data: { applied: number; weight: number }; label: string }[];

    const formatPercent = (value: number | undefined): string => {
        if (value === undefined || value === 0) return 'No adjustment';
        return `${value > 0 ? '+' : ''}${(value * 100).toFixed(0)}%`;
    };

    return (
        <div className="space-y-3">
            { }
            <div className="flex justify-between font-bold text-gray-900 border-b pb-2">
                <span>Base Price</span>
                { }
                <span>${typeof breakdown.basePrice === 'number' ? breakdown.basePrice.toFixed(2) : 'N/A'}</span>
            </div>

            { }
            {rules.length > 0 ? rules.map((rule) => (
                <div key={rule.key} className="flex justify-between text-sm text-gray-600">
                    <span className="flex items-center capitalize">
                        <Percent className="w-4 h-4 mr-1 text-gray-400 flex-shrink-0" /> {rule.label}
                    </span>
                    <span className={`font-medium ${rule.data.applied > 0 ? "text-red-500" : (rule.data.applied < 0 ? "text-green-500" : "text-gray-500")}`}>
                        {formatPercent(rule.data.applied)}
                        { }
                    </span>
                </div>
            )) : <p className="text-sm text-gray-500 italic">No pricing adjustments applied.</p>}

            { }
            {breakdown.breakdown && (
                <div className="pt-2 border-t text-xs text-gray-500 space-y-1 mt-2">
                    <div className="flex justify-between italic">
                        <span>Raw Calculated Price:</span>
                        { }
                        <span>${typeof breakdown.breakdown.rawPrice === 'number' ? breakdown.breakdown.rawPrice.toFixed(2) : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between italic">
                        <span>Allowed Range (Floor/Ceiling):</span>
                        { }
                        <span>
                            ${typeof breakdown.floorPrice === 'number' ? breakdown.floorPrice.toFixed(2) : 'N/A'}
                            {' - '}
                            ${typeof breakdown.ceilingPrice === 'number' ? breakdown.ceilingPrice.toFixed(2) : 'N/A'}
                        </span>
                    </div>
                </div>
            )}

            { }
            <div className="flex justify-between items-center font-semibold pt-3 border-t-2 border-dashed mt-3">
                <span className="flex items-center text-indigo-700">
                    <TrendingUp className="w-5 h-5 mr-2" /> Current Final Price
                </span>
                <span className={`text-xl font-bold flex items-center ${isAdjustedUp ? "text-red-600" : isAdjustedDown ? "text-green-600" : "text-gray-700"
                    }`}>
                    {isAdjustedUp && <ArrowUp size={16} className="mr-1" />}
                    {isAdjustedDown && <ArrowDown size={16} className="mr-1" />}
                    { }
                    ${typeof breakdown.finalPrice === 'number' ? breakdown.finalPrice.toFixed(2) : 'N/A'}
                </span>
            </div>
        </div>
    );
}