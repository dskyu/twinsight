import { ChannelLogo } from "./channel-logo";
import { getChannel } from "@/lib/twinsight/channels";
import type { ChannelId } from "@/lib/twinsight/types";

/**
 * Brand-tinted logo chip. `size` drives the box; the mark scales with it.
 */
export function ChannelChip({
  id,
  size = 34,
  withName = false,
}: {
  id: ChannelId;
  size?: number;
  withName?: boolean;
}) {
  const channel = getChannel(id);

  return (
    <span className="channel-chip" title={channel.name}>
      <span
        className="channel-chip__mark"
        style={{
          "--chip-color": channel.color,
          height: size,
          width: size,
        } as React.CSSProperties}
      >
        <ChannelLogo id={id} size={Math.round(size * 0.56)} />
      </span>
      {withName && <span className="channel-chip__name">{channel.name}</span>}
    </span>
  );
}
