import { type Supplier, type SupplierFilters, supplierDomain } from "./model";

interface CatalogEntry {
	category: SupplierFilters["category"];
	regions: SupplierFilters["region"][];
	supplier: Supplier;
}

const reviewedAt = "2026-12-01";
const bothRegions: CatalogEntry["regions"] = ["moscow", "oblast"];

const green = "https://green-m.ru/";
const ramenskoye = "https://ramkhp.ru/shop/flour/";
const fishport = "https://fishport.com/horeca/catalog/muka/";
const prodYeast =
	"https://prodservice.shop/catalog/khlebopekarnoe_syre/drozhzhi_sukhie/4920/";
const edaOpt = "https://eda-opt.ru/drozhzhi-suhie-saf-instant-500-gr-franciya/";
const lesaffre =
	"https://lesaffre.ru/catalog/dlya-proizvoditelej/drozhzhi-optom/";
const confiture =
	"https://opt.med-konfitur.ru/opt/catalog/brusnichnaya_nachinka_termostabilnaya_40_yagod.html";
const konex = "https://konex.ru/about/";
const prodFillings =
	"https://prodservice.shop/catalog/konditerskie_ingredienty/nachinki_bolshaya_upakovka_ot_1_kg/17396/";

function entry(
	category: CatalogEntry["category"],
	name: string,
	url: string,
	details: Partial<Record<keyof Supplier["facts"], string | [string, string]>>
): CatalogEntry {
	const facts = Object.fromEntries(
		Object.entries(details).map(([field, detail]) => [
			field,
			typeof detail === "string"
				? { url, value: detail }
				: { url: detail[1], value: detail[0] },
		])
	);
	return {
		category,
		regions: bothRegions,
		supplier: {
			checkedAt: reviewedAt,
			facts,
			id: supplierDomain(url),
			name,
			status: "verified",
			url,
		},
	};
}

const catalog = [
	entry("flour", "Зелёная Мельница", green, {
		assortment: "Пшеничная хлебопекарная, цельнозерновая и мука для пиццы",
		city: "Москва, офис продаж",
		contact: "+7 (985) 509-47-77",
		delivery:
			"Москва и Московская область, в день заказа или на следующий день",
		minimum: "Доставка от 1 т, самовывоз от 50 кг",
		packaging: "Мешки по 25 и 50 кг",
		price: "Хлебопекарная высшего сорта от 28 ₽/кг",
	}),
	entry("flour", "Раменский комбинат хлебопродуктов", ramenskoye, {
		assortment: "Пшеничная и ржаная мука",
		city: "Раменское, Московская область",
		contact: "+7 (495) 775-18-14 · post@ramkhp.ru",
		delivery:
			"По всей России, быстрая доставка в Москве. Стоимость считают по расстоянию",
		documents: [
			"Опубликована декларация на пшеничную обойную муку",
			"https://ramkhp.ru/wp-content/uploads/2022/07/deklaracziya-muka-sort-obojnaya.pdf",
		],
		packaging: "Хлебопекарная высшего сорта, мешок 25 кг",
	}),
	entry("flour", "Рыбный порт", fishport, {
		assortment: "Мука для выпечки и других задач HoReCa",
		contact: "Оформление заказа на сайте",
		delivery: "Оптовая доставка по Москве и Московской области",
	}),
	entry("yeast", "Продсервис", prodYeast, {
		assortment: "Сухие инстантные Saf-Instant с красной этикеткой",
		city: "Люберцы, Московская область",
		contact: ["Оформление заказа на сайте", "https://prodservice.shop/help/"],
		delivery:
			"Зоны Москвы и Подмосковья по графику, по России транспортными компаниями",
		packaging: "Пачка 500 г",
	}),
	entry("yeast", "Eda-Opt", edaOpt, {
		assortment: "Сухие хлебопекарные Saf-Instant",
		city: "Москва",
		contact: "8 (800) 707-67-27",
		delivery: "Курьером или транспортной службой по России",
		packaging: "500 г, 20 пачек в упаковке",
	}),
	entry("yeast", "Lesaffre", lesaffre, {
		assortment: "Прессованные и сухие хлебопекарные дрожжи",
		contact: "Заказ и консультация через регионального представителя",
		delivery: "По России через региональных представителей",
		documents: [
			"Компания сообщает о сертификации Халяль продукции российских площадок",
			"https://lesaffre.ru/o-kompanii/lesaffre-v-rossii/",
		],
		packaging: [
			"Сухие дрожжи в вакуумных упаковках по 500 г",
			"https://lesaffre.ru/catalog/dlya-proizvoditelej/drozhzhi-optom/suxie-drozhzhi/",
		],
	}),
	entry("fillings", "Мед-Конфитюр", confiture, {
		assortment: "Термостабильная брусничная начинка, 40% ягод",
		city: "Москва",
		contact: "+7 (999) 983-55-42",
		delivery: "По России, возможен самовывоз в центре Москвы",
		packaging: "Ведро 13 кг",
	}),
	entry("fillings", "Конэкс", konex, {
		assortment: "Кремовые и фруктово-ягодные начинки для пищевых производств",
		city: "Дзержинский, Московская область",
		contact: "+7 (495) 355-74-92",
		delivery: "В любой регион России по запросу покупателя",
		documents: "На сайте заявлены ISO 22000:2005 и ISO 9001:2015",
	}),
	entry("fillings", "Продсервис", prodFillings, {
		assortment: "Термостабильная шоколадная начинка Кремфил",
		city: ["Люберцы, Московская область", prodYeast],
		contact: ["Оформление заказа на сайте", "https://prodservice.shop/help/"],
		delivery: [
			"По Москве и Подмосковью по графику, по России транспортными компаниями",
			prodYeast,
		],
		documents: [
			"Опубликована спецификация шоколадной начинки",
			"https://prodservice.shop/upload/iblock/a54/br6ueq71z79sfuxbwmu8n6nhdd27x08x/0a7c9900-fbb1-11e5-b267-0015170f6d6d_880664a2-81cc-11e9-816f-00155d001848.pdf",
		],
		packaging: "Ведро 13 кг",
	}),
];

export function listSuppliers({ category, region }: SupplierFilters) {
	return catalog
		.filter(
			(record) =>
				record.category === category && record.regions.includes(region)
		)
		.map((record) => record.supplier);
}
