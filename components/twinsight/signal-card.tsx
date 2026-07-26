import { ArrowUpRight, MousePointerClick } from "lucide-react";
import { ChannelChip } from "./channel-chip";
import { getChannel } from "@/lib/twinsight/channels";
import type { Hemisphere, Signal } from "@/lib/twinsight/types";

export function SignalCard({
  index,
  paired,
  query,
  side,
  signal,
  visible,
}: {
  index: number;
  paired: boolean;
  query: string;
  side: Hemisphere;
  signal: Signal;
  visible: boolean;
}) {
  const channel = getChannel(signal.channel);

  return (
    <a
      className={`signal-card signal-card--${side} ${visible ? "is-visible" : ""} ${
        paired ? "is-paired" : ""
      }`}
      href={channel.searchUrl(query)}
      rel="noreferrer"
      style={{
        "--card-color": channel.color,
        "--card-delay": `${index * 90}ms`,
      } as React.CSSProperties}
      target="_blank"
    >
      <div className="signal-card__top">
        <ChannelChip id={signal.channel} size={30} withName />
        <span className="signal-card__meta">
          {channel.collector === "playwright" && (
            <i className="signal-card__collector">
              <MousePointerClick size={10} />
              PLAYWRIGHT
            </i>
          )}
          {signal.time}
        </span>
      </div>

      <h3>{signal.title}</h3>
      <p>{signal.excerpt}</p>

      <div className="signal-card__heat">
        <span
          className="signal-card__heat-fill"
          style={{ width: visible ? `${signal.heat}%` : "0%" }}
        />
      </div>

      <div className="signal-card__footer">
        <span className="signal-card__tone">{signal.tone}</span>
        <span className="signal-card__heat-label">
          平台内热度 {signal.heat}
          {paired && <b>· 已配对</b>}
        </span>
        <ArrowUpRight size={14} />
      </div>
    </a>
  );
}
