import logging

from duckduckgo_search import DDGS
from transformers import pipeline

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class FactChecker:
    def __init__(self):
        logger.info("Loading Fact-Checker Brain (google/flan-t5-base)...")
        # CPU is fine for this, it's small and fast
        self.pipe = pipeline(
            "text-generation", model="google/flan-t5-base", device_map="auto"
        )
        # Initialize the search tool with the new class
        self.search_tool = DDGS()
        logger.info("✅ RAG Fact Checker Loaded (with DuckDuckGo)")

    def search_web(self, query):
        """
        Performs a real-time web search to get ground truth.
        """
        try:
            # Search for news specifically
            results = self.search_tool.text(f"{query} news", max_results=3)
            if not results:
                return "No news reports found on this topic."

            # Combine snippets into a single evidence block
            evidence = " | ".join([r["body"] for r in results])
            return evidence
        except Exception as e:
            logger.error(f"Search failed: {e}")
            return "Search unavailable."

    def verify_rumor(self, text):
        """
        RAG Pipeline: Search -> Retrieve -> Reason -> Verdict
        """
        # 1. Retrieve Evidence
        logger.info(f"🔍 Searching web for: '{text}'...")
        evidence = self.search_web(text)

        # 2. Construct RAG Prompt
        prompt = (
            f"Evidence from News: {evidence}\n\n"
            f"Claim: {text}\n\n"
            "Task: Based ONLY on the evidence above, is the claim True, False, or Unverified? "
            "If the evidence mentions 'hoax', 'fake', or 'false', say False. "
            "Answer (True/False/Unverified):"
        )

        try:
            # 3. LLM Reasoning
            output = self.verifier(prompt, max_length=20)[0]["generated_text"]
            cleaned_output = output.lower().strip()

            logger.info(f"📝 LLM Output: {cleaned_output}")

            # 4. Map to System Status
            if (
                "false" in cleaned_output
                or "hoax" in cleaned_output
                or "fake" in cleaned_output
            ):
                status = "Debunked"
                reliability = 0.95
            elif "true" in cleaned_output or "confirmed" in cleaned_output:
                status = "Verified"
                reliability = 0.90
            else:
                status = "Unverified"
                reliability = 0.40

            return {"status": status, "reliability": reliability}

        except Exception as e:
            logger.error(f"Fact Check Pipeline Failed: {e}")
            return {"status": "Unverified", "reliability": 0.0}
