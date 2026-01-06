# Search Relevance Scoring

> Search Quality Assurance (SQA) and Competitor Intelligence powered by AI

An automated testing tool that combines browser automation with AI to analyze search result relevance on e-commerce platforms. This project uses Playwright for web scraping and AWS Bedrock's Claude AI to evaluate how well search results match user intent.

## 🎯 What It Does

1. **Automated Search**: Uses Playwright to search for products on Amazon.in
2. **Data Extraction**: Scrapes product titles, prices, and sponsored status
3. **AI Analysis**: Sends results to Claude 4.5 Sonnet via AWS Bedrock
4. **Relevance Scoring**: Gets likelihood scores (0-1.0) for each result
5. **Quality Metrics**: Calculates average relevance to measure search effectiveness

## 🔧 Prerequisites

- Node.js (v18 or higher)
- AWS Account with Bedrock access
- AWS credentials with appropriate permissions
- Playwright browsers installed

## 📦 Installation

```bash
npm install
```

## ⚙️ Configuration

Create a `.env` file in the parent directory (`../`) with your AWS credentials:

```env
# AWS Bedrock Credentials
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
AWS_SESSION_TOKEN=your_session_token
AWS_REGION=us-east-1

# Model Configuration
MODEL_ID=us.anthropic.claude-sonnet-4-5-20250929-v1:0
```

## 🚀 Usage

Run the semantic audit:

```bash
npm test
```

Or directly with ts-node:

```bash
npx ts-node test/search.relevance.spec.ts
```

### Customizing the Search Term

Edit the search term in `test/search.relevance.spec.ts`:

```typescript
await runSemanticAudit("iPhone 16 Pro Max");
```

## 📊 Output Example

The script provides:

1. **Console Output**: Progress indicators and product details
2. **AI Analysis**: Structured JSON with relevance scores

```json
{
  "search_term": "iPhone 16 Pro Max",
  "average_relevance": 0.94,
  "results": [
    {
      "title": "iPhone 16 Pro Max 256 GB",
      "likelihood": 1.0,
      "reason": "Exact match - Premium iPhone variant"
    },
    {
      "title": "Samsung Galaxy A55",
      "likelihood": 0.1,
      "reason": "Irrelevant - Competitor product"
    }
  ]
}
```

## 🏗️ Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│  Playwright │ ───> │  Amazon.in   │ ───> │  Products   │
│  (Browser)  │      │   Search     │      │  Extracted  │
└─────────────┘      └──────────────┘      └──────┬──────┘
                                                   │
                                                   ▼
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│  Analysis   │ <─── │ AWS Bedrock  │ <─── │   Prompt    │
│   Result    │      │  Claude 4.5  │      │  Generator  │
└─────────────┘      └──────────────┘      └─────────────┘
```

## 🔍 How It Works

### 1. Web Scraping (Playwright)
- Launches Chromium browser
- Navigates to Amazon.in
- Performs search query
- Extracts product data from search results
- Checks for element presence before reading text
- Identifies sponsored products

### 2. AI Analysis (AWS Bedrock)
- Constructs a detailed prompt with search intent
- Sends product data to Claude 4.5 Sonnet
- Receives structured JSON response
- Strips markdown formatting from AI response
- Parses and displays relevance metrics

### 3. Scoring System
- **1.0**: Exact match - Perfect result
- **0.5**: Accessory/related item - Somewhat relevant
- **0.1**: Irrelevant - Wrong product or competitor

## 🛠️ Technical Stack

- **TypeScript**: Type-safe development
- **Playwright**: Browser automation and web scraping
- **AWS SDK**: Bedrock Runtime Client for AI integration
- **dotenv**: Environment variable management
- **Claude 4.5 Sonnet**: Advanced AI model for analysis

## 📁 Project Structure

```
search-relevance-scoring/
├── test/
│   └── search.relevance.spec.ts    # Main test script
├── package.json                     # Dependencies and scripts
├── tsconfig.json                    # TypeScript configuration
└── README.md                        # This file
```

## 🎓 Use Cases

- **Search Quality Testing**: Validate e-commerce search relevance
- **Competitor Analysis**: Compare search result quality across platforms
- **A/B Testing**: Measure impact of search algorithm changes
- **SEO Insights**: Understand product ranking factors
- **Automated QA**: Continuous monitoring of search functionality

## 🔒 Security Notes

- Never commit `.env` files to version control
- Use AWS IAM roles with minimal required permissions
- Rotate AWS credentials regularly
- Consider using AWS Secrets Manager for production

## 📝 License

ISC

## 👤 Author

**thanan**

- Repository: [awesome-ai-qa-snippets](https://github.com/thananauto/awesome-AI-QA-snippets)
- Issues: [Report bugs](https://github.com/thananauto/awesome-AI-QA-snippets/issues)

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## ⭐ Keywords

Semantic search, Search relevance, Scoring, AI-powered testing, E-commerce QA
