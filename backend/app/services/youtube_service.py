from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled, NoTranscriptFound, VideoUnavailable
import re
import logging

logger = logging.getLogger(__name__)

def extract_video_id(url: str) -> str:
    patterns = [
        r"youtube\.com/watch\?v=([^&]+)",
        r"youtu\.be/([^?]+)",
        r"youtube\.com/embed/([^?]+)"
    ]
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
    raise ValueError("Invalid YouTube URL")

async def get_transcript(url: str) -> str:
    try:
        video_id = extract_video_id(url)
    except ValueError as e:
        logger.error(f"Invalid YouTube URL {url}: {e}")
        raise ValueError(f"Could not extract video ID: {str(e)}")

    try:
        api = YouTubeTranscriptApi()
        transcript_list = api.list(video_id)

        # Prefer manually created English transcripts, then auto-generated, then any
        try:
            transcript_obj = transcript_list.find_manually_created_transcript(
                ["en", "en-US", "en-GB"]
            )
        except NoTranscriptFound:
            try:
                transcript_obj = transcript_list.find_generated_transcript(
                    ["en", "en-US", "en-GB"]
                )
            except NoTranscriptFound:
                # Fall back to the first available transcript in any language
                transcript_obj = next(iter(transcript_list))

        transcript = transcript_obj.fetch()

    except TranscriptsDisabled:
        logger.error(f"Transcripts are disabled for video {video_id}")
        raise ValueError("Transcripts are disabled for this video")
    except VideoUnavailable:
        logger.error(f"Video {video_id} is unavailable or private")
        raise ValueError("Video is unavailable or private")
    except StopIteration:
        logger.error(f"No transcripts found for video {video_id}")
        raise ValueError("No transcripts available for this video")
    except Exception as e:
        logger.error(f"Failed to get transcript for video {video_id}: {e}")
        raise ValueError(f"Could not fetch YouTube transcript: {str(e)}")

    if not transcript:
        logger.error(f"Empty transcript for video {video_id}")
        raise ValueError("Video has no transcript available")

    result = " ".join([entry.text for entry in transcript])

    if not result or not result.strip():
        logger.error(f"No text extracted from transcript for video {video_id}")
        raise ValueError("Transcript is empty")

    return result