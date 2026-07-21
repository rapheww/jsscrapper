const express = require("express");
const cors = require("cors");
const cheerio = require("cheerio");
const axios = require("axios");

const app = express();
app.use(cors());
app.use(express.static("public"));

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
  getTitle(product.data);
  getSize(axiosResponse.data);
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
}

function getTitle(html){
  const $ = cheerio.load(html);
  const title = $("#pdp_product_title", html).text();
  const price = $("#price-container", html).find("span").first().text();
  const image = $('[data-testid="HeroImg"]').attr("src");
  console.log(title);
  console.log(price);
  console.log(image);
}

// Route appelée depuis ta page web
app.get("/api/product", async (req, res) => {
  const sku = req.query.sku;
  await run(sku);
  res.json({ status: "ok" }); // réponse temporaire, voir remarque ci-dessous
});

app.listen(3000, () => {
  console.log("Serveur lancé sur http://localhost:3000");
});