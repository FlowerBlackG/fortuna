// SPDX-License-Identifier: MulanPSL-2.0
import { t } from "../i18n";
import { Alert, Card, Empty } from "tdesign-react";
import { chartCurrency, distribution, number } from "../calculations";
import { useMetadata } from "../metadata";
import type { AssetRecord, ExchangeRate } from "../types";
import { Chart } from "./Chart";

export function ReportDistribution({
  records,
  rates,
  selectedCurrency,
  decimals,
}: {
  records: AssetRecord[];
  rates: ExchangeRate[];
  selectedCurrency: string;
  decimals: number;
}) {
  const { metadata } = useMetadata();
  const currency = chartCurrency(metadata, selectedCurrency);
  const currencyName =
    metadata.currencies.find((item) => item.currency_id === currency)?.name || t("No currency");
  function pieTitle(title: string, slices: { value: number }[]) {
    if (!selectedCurrency) return title;
    const total = slices.reduce((sum, slice) => sum + slice.value, 0);
    return `${title} (${number(total, decimals)} ${currencyName})`;
  }
  return (
    <div className="distribution-grid">
      {(["institution_id", "asset_type_id"] as const).map((group) => {
        const result = distribution(records, rates, currency, group);
        const positive = [];
        const negative = [];
        for (const [id, value] of result.values) {
          if (value === 0) continue;
          const asset = metadata.asset_types.find((item) => item.asset_type_id === id);
          const slice = {
            name:
              group === "asset_type_id"
                ? asset?.name || t("Missing asset type")
                : metadata.institutions.find((item) => item.institution_id === id)?.name ||
                  t("Missing institution"),
            value: Math.abs(value),
            ...(group === "asset_type_id" && asset && /^[0-9A-F]{6}$/.test(asset.color)
              ? { itemStyle: { color: `#${asset.color}` } }
              : {}),
          };
          if (value > 0) positive.push(slice);
          else negative.push(slice);
        }
        const pies = [
          { title: pieTitle(t("Positive totals"), positive), sign: 1, data: positive },
          { title: pieTitle(t("Negative totals"), negative), sign: -1, data: negative },
        ].filter((pie) => pie.data.length);
        const label =
          group === "asset_type_id"
            ? t("Distribution by asset type")
            : t("Distribution by institution");
        return (
          <Card title={label} key={group}>
            <p className="muted">
              {t("Effective value")} · {currencyName} · {t("Current filters")}
            </p>
            {result.missing ? (
              <Alert
                theme="warning"
                message={t(
                  "{0} record(s) cannot be converted. Configure exchange rates to show a complete distribution.",
                  result.missing,
                )}
              />
            ) : !pies.length ? (
              <Empty description={t("No nonzero totals in this view")} />
            ) : (
              pies.map(({ title, sign, data }) => (
                <div key={sign}>
                  <h4>{title}</h4>
                  <Chart
                    label={`${label} · ${title}`}
                    option={{
                      animation: false,
                      tooltip: {
                        trigger: "item",
                        valueFormatter: (value: number) =>
                          `${number(sign * value, decimals)} ${currencyName}`,
                      },
                      legend: { type: "scroll", bottom: 0 },
                      series: [
                        {
                          type: "pie",
                          radius: ["35%", "62%"],
                          center: ["50%", "44%"],
                          label: { formatter: "{b}: {d}%" },
                          data,
                        },
                      ],
                    }}
                  />
                </div>
              ))
            )}
          </Card>
        );
      })}
    </div>
  );
}
