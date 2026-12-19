import type { ChapterVideoItem } from "../types";
import { getYoutubeEmbedUrl } from "../youtubeUtils";

interface Props {
  video: ChapterVideoItem;
}

export default function VideoPlayer({ video }: Props) {
  const url = video.videoLinkUrl ?? "";
  const embedUrl = getYoutubeEmbedUrl(url);

  return (
    <div className="video-player">
      {embedUrl ? (
        <div className="video-player-frame">
          <iframe
            key={video.id}
            className="video-player-iframe"
            src={embedUrl}
            title={video.title ?? "Video"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <video key={video.id} className="video-player-el" src={url} controls />
      )}
      <div className="video-meta">
        <h2 className="video-title">{video.title ?? "Untitled video"}</h2>
      </div>
    </div>
  );
}
