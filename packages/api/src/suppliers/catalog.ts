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
				delivery: "Быстрая доставка по Москве, тариф рассчитывается по адресу",
			},
			oblast: {
				delivery:
					"Доставка по заявке, тариф по расстоянию. Магазин в пос. Дружба, Раменское",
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
			price: ["855,20 ₽ за мешок MAKFA 10 кг", grossMakfa],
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
			price: "290 ₽ за пачку 500 г в витрине «Москва»",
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
			availability: "В наличии по карточке товара интернет-магазина",
			contact: "+7 (999) 983-55-42",
			packaging: "Ведро 13 кг",
			price: "4 784 ₽ за 13 кг брусничной начинки (368 ₽/кг)",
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
			price: "4 628 ₽ за ведро 13 кг шоколадного «Кремфила» в витрине «Москва»",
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
			price: "781,20 ₽ за мешок 10 кг по базовому тарифу (78,12 ₽/кг)",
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
			price: "379 ₽ за пачку 500 г Angel для сладкого теста",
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
			price: "313 ₽ за пачку 500 г Saf-Instant",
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
			price: "690 ₽ за 1 кг маковой начинки VAL’DE",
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
