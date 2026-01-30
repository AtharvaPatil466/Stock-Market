import os
import json
import logging
from openai import AsyncAzureOpenAI
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

class LLMExplainerService:
    def __init__(self):
        self.api_key = os.getenv("AZURE_OPENAI_API_KEY")
        self.endpoint = os.getenv("AZURE_OPENAI_ENDPOINT")
        self.deployment_name = os.getenv("AZURE_OPENAI_DEPLOYMENT_NAME")
        self.api_version = os.getenv("AZURE_OPENAI_API_VERSION", "2024-02-15-preview")

        if not self.api_key or not self.endpoint:
            logger.warning("Azure OpenAI configuration missing in environment")
            self.client = None
        else:
            self.client = AsyncAzureOpenAI(
                api_key=self.api_key,
                azure_endpoint=self.endpoint,
                api_version=self.api_version
            )

    async def explain_rl_decision(self, allocation, market_state):
        """Explain the RL agent's decisions using market context via Azure OpenAI."""
        if not self.client:
            return "LLM Explanation unavailable: Azure OpenAI configuration missing."

        prompt = f"""
        Analyze these portfolio recommendations for the following stocks:
        Recommended Allocation: {json.dumps(allocation)}
        Market Technicals: {json.dumps(market_state)}

        Task:
        1. Explain the logic behind the BUY/SELL/HOLD actions using technicals (RSI, MACD, Volume, etc).
        2. Provide high-level market context for these stocks.
        3. STRUCTURE (EXTREMELY IMPORTANT):
           - Each section MUST be separated by TWO NEWLINES (\n\n).
           - Use '## ' for main section titles.
           - Use '### ' for subsections.
           - Use '---' on its own line to separate major sections.
           - Use bullet points ('- ') for insights, each on its own line.
           - DO NOT USE TABLES.
        4. Be dynamic, professional, and authoritative. Sound like a lead analyst.
        
        Output must be clean, spacious, and visually structured. If you don't use double newlines, the UI will break.
        """

        try:
            response = await self.client.chat.completions.create(
                model=self.deployment_name,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=1000
            )
            return response.choices[0].message.content
        except Exception as e:
            logger.error(f"Azure OpenAI Error (Explain): {e}")
            return f"Failed to generate explanation: {str(e)}"

    async def generate_risk_assessment(self, allocation):
        """Analyze portfolio risk via Azure OpenAI."""
        if not self.client:
            return "Risk assessment unavailable."

        prompt = f"Assess the risk of this portfolio allocation: {json.dumps(allocation)}. Focus on sector concentration and volatility."
        
        try:
            response = await self.client.chat.completions.create(
                model=self.deployment_name,
                messages=[{"role": "user", "content": prompt}],
                max_tokens=500
            )
            return response.choices[0].message.content
        except Exception as e:
            logger.error(f"Azure OpenAI Error (Risk): {e}")
            return "Risk assessment failed."

    async def answer_question(self, question, portfolio_data, user_id=None, history=None):
        """Answer interactive Q&A and execute tools if requested."""
        if not self.client:
            return "AI interaction unavailable."

        tools = [
            {
                "type": "function",
                "function": {
                    "name": "execute_trade",
                    "description": "Execute a BUY or SELL trade for a stock.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "symbol": {"type": "string", "description": "Ticker symbol (e.g., AAPL)."},
                            "type": {"type": "string", "enum": ["BUY", "SELL"], "description": "Order type."},
                            "quantity": {"type": "integer", "description": "Number of shares."}
                        },
                        "required": ["symbol", "type", "quantity"]
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "get_portfolio",
                    "description": "Get the user's current portfolio holdings and balance.",
                    "parameters": {"type": "object", "properties": {}}
                }
            }
        ]

        messages = [
            {"role": "system", "content": "You are the Anti Gravity AI Advisor. You are an autonomous trading agent. If the user wants to buy or sell, use the 'execute_trade' tool IMMEDIATELY. Do not just say you will do it—DO IT. If the user asks for their status or holdings, use 'get_portfolio'. Use **bolding** for values. Be professional and decisive. FORMATTING: Use '## ' for headers, and bullet points for lists. **DO NOT USE MARKDOWN TABLES** as they break the UI. Use simple line-separated text instead."}
        ]
        
        # Add history if available (limit to last 10 messages for token usage)
        if history:
            for msg in history[-10:]:
                role = "user" if msg.get("sender") == "user" or msg.get("role") == "user" else "assistant"
                content = msg.get("text") or msg.get("content", "")
                messages.append({"role": role, "content": content})
        
        # Add current context and question
        messages.append({"role": "user", "content": f"Current Portfolio Context: {json.dumps(portfolio_data)}\n\nNew Message from User: {question}"})

        try:
            response = await self.client.chat.completions.create(
                model=self.deployment_name,
                messages=messages,
                tools=tools,
                tool_choice="auto"
            )
            
            msg = response.choices[0].message
            
            if msg.tool_calls:
                return {
                    "type": "tool_call",
                    "tool_calls": [
                        {
                            "id": tc.id,
                            "function": tc.function.name,
                            "arguments": json.loads(tc.function.arguments)
                        } for tc in msg.tool_calls
                    ]
                }
            
            return {"type": "text", "answer": msg.content}
        except Exception as e:
            logger.error(f"Azure OpenAI Error (Agentic Q&A): {e}")
            return {"type": "text", "answer": f"Error interacting with AI: {str(e)}"}
