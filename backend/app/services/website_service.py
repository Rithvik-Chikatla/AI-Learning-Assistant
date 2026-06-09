import httpx
from bs4 import BeautifulSoup
import logging

logger = logging.getLogger(__name__)

async def extract_website_content(url: str) -> str:
    try:
        async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
            response = await client.get(url)
            response.raise_for_status()
    except Exception as e:
        logger.error(f"Failed to fetch {url}: {e}")
        raise ValueError(f"Could not fetch website: {str(e)}")

    if not response.text or not response.text.strip():
        logger.error(f"Empty response from {url}")
        raise ValueError("Website returned empty content")

    try:
        soup = BeautifulSoup(response.text, "html.parser")
    except Exception as e:
        logger.error(f"Failed to parse HTML from {url}: {e}")
        raise ValueError(f"Could not parse website content: {str(e)}")

    # Remove noise
    for tag in soup(["script", "style", "nav", "footer", "header", "aside"]):
        tag.decompose()

    # Get main content
    main = soup.find("main") or soup.find("article") or soup.body
    text = main.get_text(separator="\n", strip=True) if main else soup.get_text()

    # Collapse whitespace
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    result = "\n".join(lines)
    
    if not result or not result.strip():
        logger.error(f"No text content extracted from {url}")
        raise ValueError("No text content found on website")
    
    return result