const cheerio = require("cheerio");
const axios = require("axios");

async function run(sku){
  const axiosResponse = await axios.request({
    method: "GET",
    url: `https://api.nike.com/product_feed/threads/v2?filter=channelId(d9a5bc42-4b9c-4976-858a-f159cf99c647)&filter=marketplace(FR)&filter=language(fr)&filter=productInfo.merchProduct.styleColor(${sku})`,
    headers: {
      "User-Agent": "Mozilla/5.0"
    }
  });
  if (!axiosResponse.data.objects || axiosResponse.data.objects.length === 0) {
    console.log(`Invalid SKU : ${sku}`);
    return;
  }
  const slug = axiosResponse.data.objects[0].productInfo[0].productContent.slug;
  const productLink = "https://www.nike.com/fr/t/" + slug + "/" + sku;
  console.log(productLink);
  const product = await axios.request({
    method: "GET",
    url: productLink,
    headers: {
      "User-Agent": "Mozilla/5.0"
    }
  });
  const productCard = getTitle(product.data);
  const size = getSize(axiosResponse.data);
  return {
    product: productCard,
    sizes: size
  };
}

function getSize(json){
  const skus = json.objects[0].productInfo[0].skus;
  const availableSkus = json.objects[0].productInfo[0].availableSkus;

  const sizes = skus.map((sku) => {
    const availability = availableSkus.find((a) => a.id === sku.id);
    return {
      size: sku.countrySpecifications[0].localizedSize,
      level: availability ? availability.level : "INCONNU"
    };
  });
  sizes.forEach((s) => console.log(s.size + " " + s.level));
  return sizes;
}

function getTitle(html){
  const $ = cheerio.load(html);
  const title = $("#pdp_product_title", html).text();
  const price = $("#price-container", html).find("span").first().text();
  const image = $('[data-testid="HeroImg"]').attr("src");
  console.log(title);
  console.log(price);
  console.log(image);
  return {
    title: title,
    price: price,
    image: image
  };
}

// run("IM4002-100").then((result) => console.log(result));
module.exports = async (req, res) => {
  const sku = req.query.sku;

  if (!sku) {
    return res.status(400).json({ error: "SKU manquant" });
  }

  try {
    const data = await run(sku);
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};