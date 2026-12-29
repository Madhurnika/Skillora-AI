import httpx

from app.config import settings


def is_ai_configured() -> bool:
    return bool(
        settings.AI_API_KEY
        and settings.AI_PROVIDER.lower() in {"openai", "gemini"}
    )


async def generate_ai_response(
    system_prompt: str, user_prompt: str
) -> tuple[str | None, bool]:
    """
    Call the configured AI provider (OpenAI or Gemini).
    Returns (response_text, ai_powered).
    Never fakes AI: returns (None, False) if unconfigured or on error.
    """
    if not is_ai_configured():
        return None, False

    provider = settings.AI_PROVIDER.lower()
    api_key = settings.AI_API_KEY.strip()

    try:
        async with httpx.AsyncClient(timeout=25.0) as client:
            if provider == "openai":
                model = settings.AI_MODEL or "gpt-4o-mini"
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": model,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": user_prompt},
                        ],
                        "temperature": 0.4,
                    },
                )
                resp.raise_for_status()
                data = resp.json()
                text = data["choices"][0]["message"]["content"].strip()
                return text, True

            if provider == "gemini":
                model = settings.AI_MODEL or "gemini-2.0-flash"
                url = (
                    f"https://generativelanguage.googleapis.com/v1beta/models/"
                    f"{model}:generateContent?key={api_key}"
                )
                resp = await client.post(
                    url,
                    json={
                        "system_instruction": {"parts": [{"text": system_prompt}]},
                        "contents": [{"parts": [{"text": user_prompt}]}],
                        "generationConfig": {"temperature": 0.4},
                    },
                )
                resp.raise_for_status()
                data = resp.json()
                text = (
                    data["candidates"][0]["content"]["parts"][0]["text"].strip()
                )
                return text, True
    except Exception:
        return None, False

    return None, False
