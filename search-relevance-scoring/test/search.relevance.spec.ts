import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { chromium } from "playwright";
import * as dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config({ path: "../.env" });

/**
 * CONFIGURATION
 * Using the credentials from .env file
 */
const AWS_CONFIG = {
    region: process.env.AWS_REGION || "us-east-1",
    credentials: {
        accessKeyId: process.env.aws_access_key_id!,
        secretAccessKey: process.env.aws_secret_access_key!,
        sessionToken: process.env.aws_session_token!
    }
};



const MODEL_ID = process.env.MODEL_ID || "us.anthropic.claude-sonnet-4-5--v1:0";

async function runSemanticAudit(keyword: string) {
    try {
        console.log("🚀 Starting analysis...");
        // 1. INITIALIZE PLAYWRIGHT (Eyes)
        // We use a real User-Agent to help bypass basic detection without plugins
        const browser = await chromium.launch({ headless: false });
    const context = await browser.newContext({
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    });
    const page = await context.newPage();

    console.log(`🔍 Searching Amazon.in for: ${keyword}...`);
    await page.goto(`https://www.amazon.in/`);
    await page.getByRole('searchbox', { name: 'Search Amazon.in' }).fill(keyword);
    await page.getByRole('button', { name: 'Go' }).first().click();
    
    // Wait for the main result container
    await page.waitForSelector(`.s-result-item[data-component-type="s-search-result"]`);

    const elements = await page.locator(`.s-result-item[data-component-type="s-search-result"]`).all()
    const products = await Promise.all(elements.map(async (el, index) => {
        const titleLocator = el.locator('h2[aria-label] span');
        const title = await titleLocator.count() > 0 ? await titleLocator.textContent() : "No Title";
        
        const priceLocator = el.locator('.a-price-whole');
        const price = await priceLocator.count() > 0 ? await priceLocator.textContent() : "Currently Unavailable";
        
        const sponsored = await el.locator('.puis-sponsored-label-text');
        const isSponsored = await sponsored.count() > 0;
       // console.log(`${index + 1}. ${title} | Price: ₹${price} | Sponsored: ${isSponsored}`);
        return { title, price, isSponsored };
    })); 

   
    await browser.close();

    //console.log(products)

    // 2. INITIALIZE BEDROCK (The Brain)
    const client = new BedrockRuntimeClient(AWS_CONFIG);

    const prompt = `
    System: You are an E-commerce Quality Assurance Agent. Your job is to calculate the "Intent Likelihood" of search results.
    
    User Intent: The user is looking for a "${keyword}".
    
    Products Found:
    ${JSON.stringify(products, null, 2)}
    
    Task:
    For each product, provide:
    1. A Likelihood Score (0 to 1.0): 1.0 is a perfect match, 0.5 is an accessory/related item, 0.1 is irrelevant.
    2. A brief reason why (e.g., "Exact match", "Accessory match", "Competitor ad").
    3. An "Effectiveness Score" for the search engine: Did it give the user what they actually wanted?
    
    Output Format (Strict JSON):
    {
      "search_term": "${keyword}",
      "average_relevance": number,
      "results": [
        { "title": string, "likelihood": number, "reason": string }
      ]
    }
    `;

    console.log("🧠 Claude 4.5 is analyzing relevance...");

    const command = new InvokeModelCommand({
        modelId: MODEL_ID,
        contentType: "application/json",
        accept: "application/json",
        body: JSON.stringify({
            anthropic_version: "bedrock-2023-05-31",
            max_tokens: 2000,
            messages: [{ role: "user", content: prompt }]
        })
    });

    try {
        const response = await client.send(command);
        const result = JSON.parse(new TextDecoder().decode(response.body));
        
        // Extract text and remove markdown code blocks if present
        let textContent = result.content[0].text;
        textContent = textContent.replace(/```json\n?/g, '').replace(/```\n?$/g, '').trim();
        
        const analysisResult = JSON.parse(textContent);
        console.dir(analysisResult, { depth: null });
    } catch (err) {
        console.error("Error calling Bedrock:", err);
    }
    } catch (err) {
        console.error("❌ Fatal error:", err);
        throw err;
    }
}

await runSemanticAudit("iPhone 16 Pro Max");

console.log("✅ Script completed successfully!");