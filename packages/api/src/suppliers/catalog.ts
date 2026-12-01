import { type Supplier, type SupplierFilters, supplierDomain } from "./model";

type FactInput = string | readonly [value: string, url: string];
type FactsInput = Partial<Record<keyof Supplier["facts"], FactInput>> & {
	assortment: FactInput;
	contact: FactInput;
};
interface RegionalTerms {
	delivery: FactInput;
	minimum?: FactInput;
}
type Coverage = Partial<Record<SupplierFilters["region"], RegionalTerms>>;

interface CatalogEntry {
	category: SupplierFilters["category"];
	coverage: Coverage;
	details: FactsInput;
	name: string;
	url: string;
}

const reviewedAt = "2026-12-01";

const green = "https://green-m.ru/for-bakeries.html";
const greenPremium = "https://green-m.ru/products/flour-premium.html";
const greenDelivery = "https://green-m.ru/delivery.html";
const ramenskoye = "https://ramkhp.ru/shop/flour/";
const ramContacts = "https://ramkhp.ru/kontakty/";
const fishport = "https://fishport.com/horeca/catalog/muka/";
const fishportB2b = "https://fishport.com/horeca/";
const grossFlour = "https://grossfood.ru/catalog/bakaleya/muka/";
const grossYeast =
	"https://grossfood.ru/catalog/bakaleya/specii-i-pripravy/drozhzhi_saf_instant_500gr_20sht/";
const prodYeast =
	"https://prodservice.shop/catalog/khlebopekarnoe_syre/drozhzhi_sukhie/4920/";
const prodFillings =
	"https://prodservice.shop/catalog/konditerskie_ingredienty/nachinki_bolshaya_upakovka_ot_1_kg/17396/";
const prodDelivery = "https://prodservice.shop/help/delivery/";
const edaOpt = "https://eda-opt.ru/drozhzhi-suhie-saf-instant-500-gr-franciya/";
const edaDelivery = "https://eda-opt.ru/sitedostavka/";
const lesaffre =
	"https://lesaffre.ru/catalog/dlya-proizvoditelej/drozhzhi-optom/";
const confiture =
	"https://opt.med-konfitur.ru/opt/catalog/brusnichnaya_nachinka_termostabilnaya_40_yagod.html";
const confitureTerms =
	"https://opt.med-konfitur.ru/opt/about/wholesale-condition/";
const konex = "https://konex.ru/products/?catChildID=23&catID=3";
const rankon = "https://www.rankon.ru/products/termostabilnye-nachinki/";
const rankonBuyer = "https://www.rankon.ru/buyer/";

function both(delivery: FactInput, minimum?: FactInput): Coverage {
	const terms = { delivery, minimum };
	return { moscow: terms, oblast: terms };
}

const grossDelivery = "https://grossfood.ru/about/dostavka/";
const grossCoverage: Coverage = {
	moscow: {
		delivery: [
			"Доставка бесплатная при соблюдении минимальной суммы. Самовывоз с Рябиновой ул., 47с5, въезд 300 ₽",
			grossDelivery,
		],
		minimum: ["От 20 000 ₽ для доставки, сумма зависит от зоны", grossDelivery],
	},
	oblast: {
		delivery: [
			"Своим транспортом, условия доставки согласует менеджер",
			grossDelivery,
		],
		minimum: ["Для доставки за МКАД согласуется с менеджером", grossDelivery],
	},
};
const grossDetails = {
	city: ["Москва, склад на Рябиновой улице", grossFlour],
	contact: ["+7 (495) 792-80-08", grossFlour],
} satisfies Partial<FactsInput>;

const prodPickup: FactInput = [
	"Самовывоз от любой суммы, пропуск оформить у менеджера",
	prodDelivery,
];
const prodCoverage: Coverage = {
	moscow: {
		delivery: [
			"В пределах ТТК по пятницам, в Коммунарку по графику. Бесплатно от 10 000 ₽ на маршруте",
			prodDelivery,
		],
		minimum: prodPickup,
	},
	oblast: {
		delivery: [
			"Мытищи, Химки, Красногорск, Одинцово и другие города по графику. Бесплатно от 10 000 ₽ на маршруте",
			prodDelivery,
		],
		minimum: prodPickup,
	},
};
const prodDetails = {
	city: ["Пос. Чкалово, склад ПСК Томилино-2", prodDelivery],
	contact: ["8 (800) 222-79-70 · im@prodservice.ru", prodDelivery],
} satisfies Partial<FactsInput>;

const catalog: CatalogEntry[] = [
	{
		category: "flour",
		coverage: both(
			[
				"Своим транспортом по Москве и области. Самовывоз из д. Глазово, г. о. Серпухов",
				greenDelivery,
			],
			["Доставка от 1 т, самовывоз от 50 кг", greenDelivery]
		),
		details: {
			assortment:
				"Хлебопекарная высшего сорта, высокобелковая для слоёного теста и цельнозерновая",
			city: ["Москва, офис. Производство в г. о. Серпухов", greenDelivery],
			contact: ["+7 (985) 509-47-77 · info@green-m.ru", greenDelivery],
			packaging: ["Высший сорт в мешках 25 и 50 кг", greenPremium],
			price: [
				"Высший сорт от 28 ₽/кг, итог по коммерческому предложению",
				greenPremium,
			],
		},
		name: "Зелёная Мельница",
		url: green,
	},
	{
		category: "flour",
		coverage: {
			moscow: {
				delivery: "Быстрая доставка по Москве, тариф рассчитывается по адресу",
			},
			oblast: {
				delivery:
					"Доставка по заявке, тариф по расстоянию. Магазин в пос. Дружба, Раменское",
			},
		},
		details: {
			assortment: "Пшеничная хлебопекарная, ржаная и мука для пиццы «Печенов»",
			city: ["Раменское, пос. Дружба", ramContacts],
			contact: ["+7 (495) 223-18-14 · post@ramkhp.ru", ramContacts],
			packaging: [
				"Высший сорт ГОСТ в мешках 5, 10, 25 и 50 кг",
				"https://ramkhp.ru/pricelist/",
			],
			price: [
				"808 ₽ за 25 кг высшего сорта ГОСТ по прайсу от 07.09.2026",
				"https://ramkhp.ru/pricelist/",
			],
		},
		name: "Раменский комбинат хлебопродуктов",
		url: ramenskoye,
	},
	{
		category: "flour",
		coverage: {
			moscow: {
				delivery: "Со склада в Москве, условия доставки согласует менеджер",
			},
			oblast: {
				delivery:
					"Своим транспортом по согласованию, запросите расчёт на ваш адрес",
			},
		},
		details: {
			assortment:
				"Пшеничная хлебопекарная высшего, первого и второго сорта, ржаная",
			city: "Москва, склад на Угрешской, 33",
			contact: "+7 (499) 755-93-00 · info@mukomol24.ru",
			packaging:
				"Мешок 50 кг для «Кораблино», также есть позиции по 10 и 25 кг",
			price:
				"«Кораблино» высший сорт 1 250 ₽ за 50 кг, от 10 т — 1 200 ₽ за мешок",
		},
		name: "Мукомол24",
		url: "https://mukomol24.ru/",
	},
	{
		category: "flour",
		coverage: both([
			"Москва и область, стоимость по адресу. Цены каталога при заказе от 10 000 ₽",
			fishportB2b,
		]),
		details: {
			assortment:
				"Пшеничная MAKFA и мука для пиццы Mamma Mia, Супер Мука и Molino Grassi",
			contact: "8 (800) 250-35-87, приём заказов с 06:00 до 22:00",
			documents: [
				"Поставщик сообщает, что предоставляет документы на продукцию",
				fishportB2b,
			],
			packaging: "MAKFA 2 и 10 кг, Супер Мука для пиццы 25 кг",
			price: "Мука для пиццы Molino Grassi — 3 200 ₽ за 25 кг по каталогу",
		},
		name: "Рыбный порт",
		url: fishport,
	},
	{
		category: "flour",
		coverage: grossCoverage,
		details: {
			...grossDetails,
			assortment:
				"Пшеничная «Алейка», «Беляевская», MAKFA и мука для пиццы Molino Grassi",
			packaging: "Например, «Алейка» первого сорта 25 кг и MAKFA 10 кг",
		},
		name: "Гросс Фуд",
		url: grossFlour,
	},
	{
		category: "yeast",
		coverage: prodCoverage,
		details: {
			...prodDetails,
			assortment:
				"Красные сухие Saf-Instant для теста с сахаром до 10% от массы муки",
			packaging: "Пачка 500 г",
		},
		name: "Продсервис",
		url: prodYeast,
	},
	{
		category: "yeast",
		coverage: {
			moscow: {
				delivery: ["Курьером, 500 ₽ в пределах МКАД", edaDelivery],
				minimum: ["6 000 ₽ на заказ", edaDelivery],
			},
			oblast: {
				delivery: ["За МКАД от 1 000 ₽, расчёт по адресу", edaDelivery],
				minimum: ["6 000 ₽ на заказ", edaDelivery],
			},
		},
		details: {
			assortment: "Сухие хлебопекарные Saf-Instant",
			city: "Москва, ул. Смольная, 24А",
			contact: "8 (800) 707-67-27",
			packaging: "500 г в пачке, 20 пачек в коробке",
			price: "209 ₽ за пачку 500 г или 4 170 ₽ за коробку из 20 пачек",
		},
		name: "Eda-Opt",
		url: edaOpt,
	},
	{
		category: "yeast",
		coverage: both(
			"Через региональных представителей. Условия отгрузки согласуют по заявке"
		),
		details: {
			assortment:
				"Прессованные и сухие хлебопекарные дрожжи для разных видов теста",
			contact:
				"+7 (812) 667-85-70 · заявка региональному представителю на сайте",
			packaging: [
				"Сухие дрожжи в вакуумных упаковках по 500 г",
				"https://lesaffre.ru/catalog/dlya-proizvoditelej/drozhzhi-optom/suxie-drozhzhi/",
			],
		},
		name: "Lesaffre",
		url: lesaffre,
	},
	{
		category: "yeast",
		coverage: both([
			"Расписание и условия поставок для Москвы и МО согласует менеджер по территории",
			"https://swlife.ru/regions",
		]),
		details: {
			assortment:
				"Сухие хлебопекарные Saf-Instant с красной этикеткой, артикул 70755",
			contact: "8 (800) 200-58-58",
			packaging: "Пачка 500 г",
		},
		name: "Свит Лайф Фудсервис",
		url: "https://swlife.ru/70755",
	},
	{
		category: "yeast",
		coverage: grossCoverage,
		details: {
			...grossDetails,
			assortment: "Сухие дрожжи Saf-Instant от «Саф-Нева», артикул 0000000262",
			packaging: "Пачка 500 г",
			price: "282,20 ₽ за пачку 500 г по карточке товара",
		},
		name: "Гросс Фуд",
		url: grossYeast,
	},
	{
		category: "fillings",
		coverage: {
			moscow: {
				delivery: [
					"Сборка заказа занимает 1–3 рабочих дня. Доставка по Москве или до терминала ТК",
					confitureTerms,
				],
				minimum: ["15 000 ₽ для доставки по Москве или до ТК", confitureTerms],
			},
			oblast: {
				delivery: [
					"По Московской области. Самовывоз из Хотькова, ул. Полевая, 2",
					confitureTerms,
				],
				minimum: [
					"25 000 ₽ для доставки по области, 15 000 ₽ для самовывоза",
					confitureTerms,
				],
			},
		},
		details: {
			assortment:
				"Термостабильная брусничная начинка, 40% ягод, артикул 00-00010400",
			contact: "+7 (999) 983-55-42",
			packaging: "Ведро 13 кг",
			price: "5 109 ₽ за 13 кг брусничной начинки (393 ₽/кг)",
		},
		name: "Мед-Конфитюр",
		url: confiture,
	},
	{
		category: "fillings",
		coverage: both([
			"Доставка по России по запросу, параметры партии и сроки согласуют",
			"https://konex.ru/about/",
		]),
		details: {
			assortment:
				"Кремовые термостабильные начинки для выпечки, в том числе шоколадная и ванильная",
			city: ["Дзержинский, Московская область", "https://konex.ru/about/"],
			contact: "+7 (495) 355-74-92",
		},
		name: "Конэкс",
		url: konex,
	},
	{
		category: "fillings",
		coverage: prodCoverage,
		details: {
			...prodDetails,
			assortment:
				"Шоколадная термостабильная начинка «Кремфил» от Puratos, устойчива к выпечке и замораживанию по описанию",
			documents:
				"Спецификация «Кремфил шоколадная 4005727» во вкладке «Описание»",
			packaging: "Ведро 13 кг",
		},
		name: "Продсервис",
		url: prodFillings,
	},
	{
		category: "fillings",
		coverage: both([
			"Доставка партий от 1 000 кг по согласованию, меньшие заказы можно забрать в Апрелевке",
			rankonBuyer,
		]),
		details: {
			assortment:
				"Термостабильные начинки «Вишня», «Клубника», «Абрикос» и шоколадная",
			city: [
				"Апрелевка, склад и производство",
				"https://www.rankon.ru/contacts/",
			],
			contact: [
				"+7 (495) 755-57-76, доб. 101 · rankon@yandex.ru",
				"https://www.rankon.ru/contacts/",
			],
			packaging: "Десертные начинки по 14 кг",
		},
		name: "Ранкон",
		url: rankon,
	},
];

export function listSuppliers({ category, region }: SupplierFilters) {
	const suppliers: Supplier[] = [];
	for (const {
		category: listedCategory,
		coverage,
		details,
		name,
		url,
	} of catalog) {
		const terms = coverage[region];
		if (listedCategory !== category || !terms) {
			continue;
		}
		const facts = Object.fromEntries(
			Object.entries({ ...details, ...terms }).flatMap(([field, detail]) =>
				detail
					? [
							[
								field,
								typeof detail === "string"
									? { url, value: detail }
									: { url: detail[1], value: detail[0] },
							],
						]
					: []
			)
		);
		suppliers.push({
			checkedAt: reviewedAt,
			facts,
			id: supplierDomain(url),
			name,
			region,
			status: "verified",
			url,
		});
	}
	return suppliers;
}
