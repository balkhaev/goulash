import {
	type Supplier,
	type SupplierDeliveryPolicy,
	type SupplierFilters,
	type SupplierPackQuote,
	supplierDomain,
} from "./model";

type FactInput = string | readonly [value: string, url: string];
interface PackPrice {
	note?: string;
	quote: SupplierPackQuote;
	url?: string;
}

type FactsInput = Partial<
	Record<Exclude<keyof Supplier["facts"], "price">, FactInput>
> & {
	assortment: FactInput;
	contact: FactInput;
	price?: FactInput | PackPrice;
};
interface RegionalTerms {
	delivery: FactInput;
	deliveryPolicy?: SupplierDeliveryPolicy;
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
const fishportPizza =
	"https://fishport.com/horeca/catalog/dlya-pitstsy/muka-molino-grassi-oo-dlya-pitstsy-iz-myagkikh-sortov-pshenitsy-25-kg_1/";
const grossFlour = "https://grossfood.ru/catalog/bakaleya/muka/";
const grossMakfa =
	"https://grossfood.ru/catalog/bakaleya/muka/muka_makfa_10kg_sosnovskaya/";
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
const prodDeliveryPolicy = { freeRouteFromRubles: 10_000 };
const prodCoverage: Coverage = {
	moscow: {
		delivery: [
			"В пределах ТТК по пятницам, в Коммунарку по графику. Бесплатно от 10 000 ₽ на маршруте",
			prodDelivery,
		],
		deliveryPolicy: prodDeliveryPolicy,
		minimum: prodPickup,
	},
	oblast: {
		delivery: [
			"Мытищи, Химки, Красногорск, Одинцово и другие города по графику. Бесплатно от 10 000 ₽ на маршруте",
			prodDelivery,
		],
		deliveryPolicy: prodDeliveryPolicy,
		minimum: prodPickup,
	},
};
const prodDetails = {
	city: ["Пос. Чкалово, склад ПСК Томилино-2", prodDelivery],
	contact: ["8 (800) 222-79-70 · im@prodservice.ru", prodDelivery],
} satisfies Partial<FactsInput>;

const gurmanDelivery = "https://gurman-llc.ru/payment/";
const gurmanContact: FactInput = [
	"+7 (495) 133-00-60 · office@gurman-llc.ru",
	gurmanDelivery,
];
const gurmanCoverage: Coverage = {
	moscow: {
		delivery: ["В пределах МКАД, бесплатно от 20 000 ₽", gurmanDelivery],
	},
	oblast: {
		delivery: [
			"До 15 км от МКАД, бесплатно от 30 000 ₽. Самовывоз в Томилине",
			gurmanDelivery,
		],
	},
};
const marrStore = "https://xn--80axna.xn--p1ai";
const marrDelivery = `${marrStore}/dostavka-i-oplata/`;
const marrContact: FactInput = [
	"+7 (916) 186-65-72 · info@marr.ru",
	marrDelivery,
];
const marrCoverage: Coverage = {
	moscow: {
		delivery: ["Доставка в пределах МКАД", marrDelivery],
		minimum: ["7 000 ₽ в пределах МКАД", marrDelivery],
	},
	oblast: {
		delivery: [
			"Доставка по указанным зонам области со склада в Одинцове",
			marrDelivery,
		],
		minimum: [
			"7 000 ₽ для Одинцова и ближайших посёлков, 9 000–12 000 ₽ по остальным зонам в пределах бетонных колец",
			marrDelivery,
		],
	},
};
const carrotsDelivery = "https://dvemorkovki.ru/help/delivery/";
const carrotsContact: FactInput = [
	"+7 (495) 142-07-77 · zakaz@dvemorkovki.ru",
	carrotsDelivery,
];
const carrotsCoverage: Coverage = {
	moscow: {
		delivery: [
			"Курьером по Москве, в пункт выдачи или самовывоз из двух магазинов",
			carrotsDelivery,
		],
	},
	oblast: {
		delivery: [
			"Курьером или в пункт выдачи, тариф зависит от адреса и веса",
			carrotsDelivery,
		],
	},
};
const orderable = "Можно оформить на сайте, остаток уточнить";
const sweetTunDelivery = "https://sweettun.ru/dostavka-i-oplata";

const pudovDelivery = "https://pudov.ru/dostavka/";
const pudovCoverage = both([
	"Небольшие заказы отправляют в пункты выдачи. Тариф и сроки зависят от адреса",
	pudovDelivery,
]);
const pudovDetails = {
	availability: orderable,
	city: ["Москва, магазин в Измайлове", "https://pudov.ru/kontaktyi/"],
	contact: [
		"8 (800) 555-62-08 · info@pudov.ru",
		"https://pudov.ru/informatsiya-o-prodavtse/",
	],
} satisfies Partial<FactsInput>;

const ingredientDelivery =
	"https://ingredientpro.ru/partners/optovym-pokupatelyam";
const ingredientCoverage = both(
	[
		"Доставка по России своим автопарком или транспортной компанией. Тариф рассчитает менеджер",
		ingredientDelivery,
	],
	[
		"5 000 ₽ при заказе через корзину",
		"https://ingredientpro.ru/catalog/cat-3/muka-rzhanaya-obdirnaya-40-kg",
	]
);
const ingredientContact: FactInput = [
	"8 (800) 700-84-05",
	"https://ingredientpro.ru/kontakty",
];

const profiDelivery =
	"https://profihleb.ru/catalog/konditerskie-ingredienty/nachinki/nachinki-kremovye/7198/";
const profiCoverage = both([
	"Отправляют транспортной компанией из Благовещенска. Сдача груза в терминал отправления бесплатна от 10 000 ₽",
	profiDelivery,
]);
const profiDetails = {
	city: ["Благовещенск, оптовый склад", profiDelivery],
	contact: ["+7 (963) 814-17-90", profiDelivery],
	price: ["Цены для клиентов после заключения договора", profiDelivery],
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
			availability: [
				"Высший сорт отмечен в наличии в каталоге производителя",
				"https://green-m.ru/catalog.html",
			],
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
				delivery: [
					"Доставка от 100 кг в пределах 150 км от магазина, тариф по адресу",
					"https://ramkhp.ru/",
				],
				deliveryPolicy: { minimumKilograms: 100 },
			},
			oblast: {
				delivery: [
					"Доставка от 100 кг в пределах 150 км от магазина в пос. Дружба, тариф по адресу",
					"https://ramkhp.ru/",
				],
				deliveryPolicy: { minimumKilograms: 100 },
			},
		},
		details: {
			assortment: "Пшеничная хлебопекарная, ржаная и мука для пиццы «Печенов»",
			availability: [orderable, "https://ramkhp.ru/shop/flour/bags/"],
			city: ["Раменское, пос. Дружба", ramContacts],
			contact: ["+7 (495) 223-18-14 · post@ramkhp.ru", ramContacts],
			packaging: [
				"Высший сорт ГОСТ в мешках 5, 10, 25 и 50 кг",
				"https://ramkhp.ru/pricelist/",
			],
			price: {
				note: "По прайсу от 07.09.2026",
				quote: { kilograms: 25, label: "Мука высшего сорта ГОСТ", rubles: 808 },
				url: "https://ramkhp.ru/pricelist/",
			},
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
			availability: "«Кораблино» 50 кг есть в форме заказа, остаток уточнить",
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
			availability: [orderable, fishportPizza],
			contact: "8 (800) 250-35-87, приём заказов с 06:00 до 22:00",
			documents: [
				"Поставщик сообщает, что предоставляет документы на продукцию",
				fishportB2b,
			],
			packaging: "MAKFA 2 и 10 кг, Супер Мука для пиццы 25 кг",
			price: ["3 200 ₽ за мешок 25 кг Molino Grassi для пиццы", fishportPizza],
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
			availability: ["MAKFA 10 кг в наличии на московском складе", grossMakfa],
			packaging: ["Мешок MAKFA 10 кг", grossMakfa],
			price: {
				quote: { kilograms: 10, label: "Мука MAKFA", rubles: 855.2 },
				url: grossMakfa,
			},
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
			availability: "В наличии в витрине «Москва», склад выдачи уточнить",
			packaging: "Пачка 500 г",
			price: {
				note: "Витрина «Москва»",
				quote: { kilograms: 0.5, label: "Красные Saf-Instant", rubles: 290 },
			},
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
			availability: "В наличии по карточке товара интернет-магазина",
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
			price: "303 ₽ за пачку 500 г в витрине Москвы, от 2 пачек",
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
			availability: "Для Москвы под заказ. Наличие отмечено в Красноярске",
			packaging: "Пачка 500 г",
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
				deliveryPolicy: { minimumRubles: 15_000 },
				minimum: ["15 000 ₽ для доставки по Москве или до ТК", confitureTerms],
			},
			oblast: {
				delivery: [
					"По Московской области. Самовывоз из Хотькова, ул. Полевая, 2",
					confitureTerms,
				],
				deliveryPolicy: { minimumRubles: 25_000 },
				minimum: [
					"25 000 ₽ для доставки по области, 15 000 ₽ для самовывоза",
					confitureTerms,
				],
			},
		},
		details: {
			assortment:
				"Термостабильная брусничная начинка, 40% ягод, артикул 00-00010400",
			availability: "В наличии по карточке товара интернет-магазина",
			contact: "+7 (999) 983-55-42",
			packaging: "Ведро 13 кг",
			price: {
				note: "368 ₽/кг",
				quote: { kilograms: 13, label: "Брусничная начинка", rubles: 4784 },
			},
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
			availability: "В наличии в витрине «Москва», склад выдачи уточнить",
			documents:
				"Спецификация «Кремфил шоколадная 4005727» во вкладке «Описание»",
			packaging: "Ведро 13 кг",
			price: {
				note: "Витрина «Москва»",
				quote: { kilograms: 13, label: "Шоколадный «Кремфил»", rubles: 4628 },
			},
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
			price: [
				"«Вишня» 14 кг указана от 980 ₽, точная цена по заявке",
				"https://www.rankon.ru/products/vishnya3/",
			],
		},
		name: "Ранкон",
		url: rankon,
	},
	{
		category: "flour",
		coverage: both([
			"Доставка по Москве и области. Тариф и минимальную сумму уточните у менеджера",
			"https://ekorfish.com/delivery/",
		]),
		details: {
			assortment: "Пшеничная мука для пиццы Mamma Mia Pizza, высший сорт",
			availability: "В наличии на московском складе по карточке товара",
			city: [
				"Москва, оптовая база на Открытом шоссе",
				"https://ekorfish.com/contacts/",
			],
			contact: [
				"+7 (495) 637-82-28 · info@ekorfish.ru",
				"https://ekorfish.com/contacts/",
			],
			packaging: "Мешок 10 кг",
			price: {
				note: "Базовая цена 78,12 ₽/кг",
				quote: { kilograms: 10, label: "Мука Mamma Mia Pizza", rubles: 781.2 },
			},
		},
		name: "ПТК Экор",
		url: "https://ekorfish.com/products/muka-dlya-pitstsy-10kg-melkombinat-1-10-/",
	},
	{
		category: "flour",
		coverage: gurmanCoverage,
		details: {
			assortment: "Пшеничная хлебопекарная мука «Лимак», высший сорт",
			availability: orderable,
			city: ["Томилино, площадка самовывоза", gurmanDelivery],
			contact: gurmanContact,
			packaging: "Мешок 10 кг",
			price: "356 ₽ за мешок 10 кг «Лимак»",
		},
		name: "ТД «Гурман»",
		url: "https://gurman-llc.ru/catalog/muka/muka_pshenichnaya_kh_p_v_s_limak_10_kg/",
	},
	{
		category: "flour",
		coverage: marrCoverage,
		details: {
			assortment: "Пшеничная хлебопекарная мука высшего сорта «Экстра»",
			availability: orderable,
			city: ["Одинцово, склад на Восточной улице", marrDelivery],
			contact: marrContact,
			packaging: "Коробка 12 кг, 6 пакетов по 2 кг",
			price: "744 ₽ за коробку 12 кг «Экстра»",
		},
		name: "МАРР Руссия",
		url: `${marrStore}/catalog/bakaleya-napitki/muka/muka-pshenichnaya-v-s-ekstra-12-kg-2-kg-kh-6-sht-rossiya/`,
	},
	{
		category: "yeast",
		coverage: carrotsCoverage,
		details: {
			assortment:
				"Сухие инстантные дрожжи Angel для сладкого теста, артикул 4577",
			availability: "В наличии в интернет-магазине и двух магазинах в Москве",
			city: ["Москва, магазины у Пражской и Савёловской", carrotsDelivery],
			contact: carrotsContact,
			packaging: "Пачка 500 г",
			price: {
				quote: {
					kilograms: 0.5,
					label: "Angel для сладкого теста",
					rubles: 379,
				},
			},
		},
		name: "Две Морковки",
		url: "https://dvemorkovki.ru/catalog/ingredients/4577/",
	},
	{
		category: "yeast",
		coverage: gurmanCoverage,
		details: {
			assortment: "Сухие дрожжи Saf-Instant",
			availability: orderable,
			city: ["Томилино, площадка самовывоза", gurmanDelivery],
			contact: gurmanContact,
			packaging: "Пачка 500 г, 20 пачек в упаковке",
			price: "250 ₽ за пачку 500 г или 5 000 ₽ за упаковку из 20 пачек",
		},
		name: "ТД «Гурман»",
		url: "https://gurman-llc.ru/catalog/bakaleya/drozhzhi_sukhie_saf_instant_500_gr/",
	},
	{
		category: "yeast",
		coverage: marrCoverage,
		details: {
			assortment: "Сухие хлебопекарные дрожжи Saf-Instant",
			availability: orderable,
			city: ["Одинцово, склад на Восточной улице", marrDelivery],
			contact: marrContact,
			packaging: "Пачка 500 г",
			price: { quote: { kilograms: 0.5, label: "Saf-Instant", rubles: 313 } },
		},
		name: "МАРР Руссия",
		url: `${marrStore}/catalog/vse-dlya-konditera/ingredienty-spetsii/drozhzhi-sukhie-saf-instant-500-g/`,
	},
	{
		category: "fillings",
		coverage: carrotsCoverage,
		details: {
			assortment: "Термостабильная маковая начинка VAL’DE, артикул 407125",
			availability: "В наличии в интернет-магазине (Москва)",
			city: ["Москва", carrotsDelivery],
			contact: carrotsContact,
			packaging: "Упаковка 1 кг",
			price: {
				quote: { kilograms: 1, label: "Маковая начинка VAL’DE", rubles: 690 },
			},
		},
		name: "Две Морковки",
		url: "https://dvemorkovki.ru/catalog/ingredients/spetsii_pryanosti/407125/",
	},
	{
		category: "fillings",
		coverage: {
			moscow: {
				delivery: [
					"Курьер в пределах МКАД и бесплатный самовывоз",
					sweetTunDelivery,
				],
			},
			oblast: {
				delivery: [
					"Курьер по области или отправка транспортной компанией, тариф по адресу",
					sweetTunDelivery,
				],
			},
		},
		details: {
			assortment:
				"Термостабильная начинка «Кремфил» с ароматом ванили, модель 23099",
			availability: orderable,
			city: ["Москва, район м. Юго-Западная", "https://sweettun.ru/kontakty"],
			contact: [
				"8 (800) 511-13-12 · sweettun@yandex.ru",
				"https://sweettun.ru/kontakty",
			],
			packaging: "Ведро 13 кг",
			price: "3 000 ₽ за ведро 13 кг ванильного «Кремфила» в интернет-магазине",
		},
		name: "Sweet Tun",
		url: "https://sweettun.ru/nachinki-i-pyure/termostabilnye/nachinka-termostabilnaya-kremfil-s-aromatom-vanili-13-kg",
	},
	{
		category: "fillings",
		coverage: both([
			"Курьер по Москве и области. Есть варианты через пункты выдачи",
			"https://pichevieingredienti.ru/delivery",
		]),
		details: {
			assortment: "Термостабильная начинка «Кафа Термо» Ваниллафил Банан",
			availability: orderable,
			contact: "zakaz-shop@internet.ru",
			packaging: "Ведро 13 кг",
			price: "3 127 ₽ за ведро 13 кг по акции на сайте",
		},
		name: "Пищевые ингредиенты №1",
		url: "https://pichevieingredienti.ru/products/nachinka-kafa-termo-vanillafil-banan-13-kg-vedro-1-100438",
	},
	{
		category: "flour",
		coverage: pudovCoverage,
		details: {
			...pudovDetails,
			assortment: "Пшеничная хлебопекарная мука высшего сорта",
			packaging: "Пакет 3 кг",
			price: {
				quote: { kilograms: 3, label: "Пшеничная мука в/с", rubles: 236 },
			},
		},
		name: "С.Пудовъ",
		url: "https://pudov.ru/product/muka-pshenichnaya-khlebopekarnaya-v-s-s-pudov-3-kg/",
	},
	{
		category: "flour",
		coverage: ingredientCoverage,
		details: {
			assortment: "Ржаная обдирная мука, артикул ИС000909",
			availability: "В наличии по данным каталога. Склад отгрузки уточните",
			contact: ingredientContact,
			packaging: "Мешок 50 кг",
			price: "Цена доступна по запросу",
		},
		name: "ИнгредиентПро",
		url: "https://ingredientpro.ru/catalog/cat-3/muka-rzhanaya-obdirnaya-40-kg",
	},
	{
		category: "flour",
		coverage: profiCoverage,
		details: {
			...profiDetails,
			assortment: "Пшеничная мука высшего сорта для слоёного теста",
			availability: "В наличии в Благовещенске по данным карточки товара",
			packaging: "Мешок 25 кг",
		},
		name: "Центр Пищевых Технологий",
		url: "https://profihleb.ru/catalog/khlebopekarnye-ingredienty/muka_1/muka-pshenichnaya-khlebopekarnaya-vysshiy-sort-dlya-sloyenykh-izdeliy-25-kg/",
	},
	{
		category: "yeast",
		coverage: pudovCoverage,
		details: {
			...pudovDetails,
			assortment: "Быстродействующие сухие хлебопекарные дрожжи",
			packaging: "Пакетик 6 г",
			price: {
				quote: {
					kilograms: 0.006,
					label: "Быстродействующие дрожжи",
					rubles: 32,
				},
			},
		},
		name: "С.Пудовъ",
		url: "https://pudov.ru/product/drozhzhi-bystrodeystvuyushchie-khlebopekarnye-sukhie-s-pudov-6-g/",
	},
	{
		category: "yeast",
		coverage: ingredientCoverage,
		details: {
			assortment: "Сухие хлебопекарные дрожжи Magest для сладкого теста",
			availability: "В наличии по данным каталога. Склад отгрузки уточните",
			contact: ingredientContact,
			packaging: "Спайка 1 кг из двух упаковок по 500 г. Короб 10 кг",
			price: ["По запросу", "https://ingredientpro.ru/taxonomy/term/13"],
		},
		name: "ИнгредиентПро",
		url: "https://ingredientpro.ru/catalog/cat-36/drozhzhi-pekarnye-suhie-magest-dlya-sladkogo-testa",
	},
	{
		category: "yeast",
		coverage: both([
			"Отправляют СДЭК, ПЭК и Деловыми Линиями. Доставка оплачивается по тарифу перевозчика",
			"https://korona-agro.ru/services/dostavka/",
		]),
		details: {
			assortment: "Инстантные сухие дрожжи Gloripan для малосладкого теста",
			availability: "Короб 10 кг в наличии по данным карточки товара",
			city: ["Самара", "https://korona-agro.ru/stores/1/"],
			contact: ["+7 (846) 200-55-55", "https://korona-agro.ru/stores/1/"],
			packaging: "Короб 10 кг, пачки по 500 г",
			price: {
				quote: { kilograms: 10, label: "Gloripan, короб", rubles: 3190 },
			},
		},
		name: "Корона-Агро",
		url: "https://korona-agro.ru/catalog/ingredienty_khlebopekarnye/drozhzhi/drozhzhi_sukhie/58921/",
	},
	{
		category: "fillings",
		coverage: profiCoverage,
		details: {
			...profiDetails,
			assortment: "Карамельная термостабильная начинка «Кремфил», Puratos",
			availability: "В наличии в Благовещенске по данным карточки товара",
		},
		name: "Центр Пищевых Технологий",
		url: profiDelivery,
	},
	{
		category: "fillings",
		coverage: ingredientCoverage,
		details: {
			assortment:
				"Термостабильная начинка «Ратибор» с кусочками вишни, 4.2.3.3",
			availability: "Нет в наличии по данным карточки товара",
			contact: ingredientContact,
			packaging: "Ведро 20 кг",
			price: "Цена доступна по запросу",
		},
		name: "ИнгредиентПро",
		url: "https://ingredientpro.ru/catalog/cat-3/nachinka-termostabilnaya-s-kusochkami-fruktov-vishnya-4233",
	},
	{
		category: "fillings",
		coverage: both([
			"Курьером по Москве и области или СДЭК. Тариф по адресу при оформлении",
			"https://www.domkonditeroff.ru/page/delivery",
		]),
		details: {
			assortment: "Термостабильная фруктовая начинка «Груша – инжир»",
			availability: orderable,
			city: [
				"Балашиха, склад на Кооперативной улице",
				"https://www.domkonditeroff.ru/page/contacts",
			],
			contact: [
				"info@domkonditeroff.ru",
				"https://www.domkonditeroff.ru/page/contacts",
			],
			packaging: "Упаковка 500 г",
			price: { quote: { kilograms: 0.5, label: "Груша – инжир", rubles: 179 } },
		},
		name: "Домкондитерофф",
		url: "https://www.domkonditeroff.ru/product/napolnitel-fruktovyy-termostabilnyy-grusha-inzhir-500-gr",
	},
];

const priceFormat = new Intl.NumberFormat("ru-RU", {
	maximumFractionDigits: 2,
});
const fractionalPriceFormat = new Intl.NumberFormat("ru-RU", {
	maximumFractionDigits: 2,
	minimumFractionDigits: 2,
});
const weightFormat = new Intl.NumberFormat("ru-RU", {
	maximumFractionDigits: 3,
});

function isPackPrice(
	detail: FactInput | PackPrice | undefined
): detail is PackPrice {
	return (
		detail !== undefined && typeof detail === "object" && "quote" in detail
	);
}

function sourceFact(detail: FactInput | PackPrice, url: string) {
	if (typeof detail === "string") {
		return { url, value: detail };
	}
	if (!isPackPrice(detail)) {
		return { url: detail[1], value: detail[0] };
	}
	const { kilograms, rubles } = detail.quote;
	const weight =
		kilograms < 1
			? `${weightFormat.format(kilograms * 1000)} г`
			: `${weightFormat.format(kilograms)} кг`;
	const formatter = Number.isInteger(rubles)
		? priceFormat
		: fractionalPriceFormat;
	const amount = formatter
		.format(rubles)
		.replaceAll("\u00a0", " ")
		.replaceAll("\u202f", " ");
	const value = `${amount} ₽ за ${weight}${detail.note ? ` (${detail.note})` : ""}`;
	return { url: detail.url ?? url, value };
}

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
		const { deliveryPolicy, ...regionalFacts } = terms;
		const facts = Object.fromEntries(
			Object.entries({ ...details, ...regionalFacts }).flatMap(
				([field, detail]) => (detail ? [[field, sourceFact(detail, url)]] : [])
			)
		);
		suppliers.push({
			checkedAt: reviewedAt,
			deliveryPolicy,
			facts,
			id: supplierDomain(url),
			name,
			packQuote: isPackPrice(details.price) ? details.price.quote : undefined,
			region,
			status: "verified",
			url,
		});
	}
	return suppliers;
}
