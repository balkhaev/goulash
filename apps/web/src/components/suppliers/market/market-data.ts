const priceRows = [
	["2025-11", 63.01, 57.53, 23.35, null],
	["2025-12", 63.01, 57.42, 23, null],
	["2026-01", 63.83, 58.44, 22.92, 169.18],
	["2026-02", 62.83, 57.87, 22.71, 169.13],
	["2026-03", 63.38, 58.74, 22.68, 167.98],
	["2026-04", 62.39, 57.99, 22.92, 170.8],
	["2026-05", 62.12, 58.15, 22.67, 173.34],
	["2026-06", 63.19, 57.78, 22.38, 176.08],
	["2026-07", 61.37, 58.21, 23.12, 174.3],
	["2026-08", 61.41, 57.53, 22.88, 169.92],
	["2026-09", 62.88, 58.3, 22.51, 164.78],
	["2026-10", 63.31, 57.91, null, null],
] as const;

export const monthlyPrices = priceRows.map(
	([month, moscow, oblast, flourProducer, yeastProducer]) => ({
		flourProducer,
		month,
		moscow,
		oblast,
		yeastProducer,
	})
);

export type MarketPriceKey = Exclude<
	keyof (typeof monthlyPrices)[number],
	"month"
>;

const retailSources = [
	{
		label: "Розница 2025",
		url: "https://web.archive.org/web/20260428050407id_/https://rosstat.gov.ru/storage/mediabank/sred_potreb_cen_2025.xlsx",
	},
	{
		label: "Розница 2026",
		url: "https://rosstat.gov.ru/storage/mediabank/sred_potreb_cen_10-2026.xlsx",
	},
];
const producerSource = {
	label: "Отпускные цены производителей",
	url: "https://rosstat.gov.ru/storage/mediabank/Proizvoditeli_Cena_09-2026.xlsx",
};

interface MarketPriceView {
	description: string;
	label: string;
	lines: readonly { key: MarketPriceKey; label: string }[];
	sources: readonly { label: string; url: string }[];
	value: string;
}

export const marketPriceViews: readonly MarketPriceView[] = [
	{
		description: "Пшеничная мука в рознице. Средние цены на конец месяца.",
		label: "Мука · розница",
		lines: [
			{ key: "moscow", label: "Москва" },
			{ key: "oblast", label: "Московская область" },
		],
		sources: retailSources,
		value: "retail",
	},
	{
		description:
			"Хлебопекарная мука высшего сорта. Отпускные цены в ЦФО на конец месяца.",
		label: "Мука · производители ЦФО",
		lines: [{ key: "flourProducer", label: "Производители ЦФО" }],
		sources: [producerSource],
		value: "flour",
	},
	{
		description:
			"Сухие хлебопекарные дрожжи. Отпускные цены в ЦФО на конец месяца.",
		label: "Дрожжи · производители ЦФО",
		lines: [{ key: "yeastProducer", label: "Производители ЦФО" }],
		sources: [producerSource],
		value: "yeast",
	},
	{
		description:
			"Для термостабильных начинок нет сопоставимого помесячного ряда в проверенных источниках. Текущие предложения доступны в калькуляторе.",
		label: "Начинки",
		lines: [],
		sources: [],
		value: "fillings",
	},
];

export const regionalProduction = {
	moscow: 228.3,
	oblast: 334.8,
	total: 563.2,
	url: "https://rosstat.gov.ru/storage/mediabank/prod_oper_09-2026.xlsx",
};

export const numberFormat = new Intl.NumberFormat("ru-RU", {
	maximumFractionDigits: 2,
});
