class LocalLLMProvider:
    model = "local-development-model"

    async def generate(self, messages: list[dict[str, str]], temperature: float = 0.2) -> str:
        context = next((item["content"] for item in messages if item["role"] == "user"), "")
        question = context.split("Question:", 1)[-1].strip().split("\n", 1)[0]
        return (
            "I could not call the configured language model in local mode. "
            f"Your question was: {question}. Set GEMINI_API_KEY (or MISTRAL_API_KEY with LLM_PROVIDER=mistral) to generate an answer from the retrieved context."
        )
