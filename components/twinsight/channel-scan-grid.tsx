import { Check, LoaderCircle, MousePointerClick } from "lucide-react";
import { ChannelLogo } from "./channel-logo";
import { CHANNELS } from "@/lib/twinsight/channels";
import type { Channel, Dataset } from "@/lib/twinsight/types";

type ScanStatus = "queued" | "scanning" | "done";

/**
 * Phase at which each hemisphere starts scanning. Playwright channels wait
 * for the browser-scout phase so the grid mirrors the orchestration graph.
 */
function startPhaseFor(channel: Channel): number {
  if (channel.collector === "playwright") return 3;
  return channel.hemisphere === "cn" ? 1 : 2;
}

function statusFor(channel: Channel, phase: number): ScanStatus {
  const start = startPhaseFor(channel);
  if (phase < start) return "queued";
  if (phase === start) return "scanning";
  return "done";
}

function ScanTile({
  channel,
  index,
  phase,
  yieldCount,
}: {
  channel: Channel;
  index: number;
  phase: number;
  yieldCount: number;
}) {
  const status = statusFor(channel, phase);

  return (
    <div
      className={`scan-tile scan-tile--${channel.hemisphere} is-${status}`}
      style={{
        "--tile-color": channel.color,
        "--tile-delay": `${index * 55}ms`,
      } as React.CSSProperties}
    >
      <span className="scan-tile__ring" aria-hidden="true" />

      <span className="scan-tile__logo">
        <ChannelLogo id={channel.id} size={22} />
      </span>

      <div className="scan-tile__body">
        <strong>{channel.name}</strong>
        <small>{channel.technique}</small>
      </div>

      <div className="scan-tile__state">
        {status === "queued" && <span className="scan-tile__queued">QUEUED</span>}
        {status === "scanning" && (
          <span className="scan-tile__scanning">
            <LoaderCircle className="tw-spin" size={11} />
            SCANNING
          </span>
        )}
        {status === "done" && (
          <span className="scan-tile__done">
            <Check size={11} />
            {yieldCount}
          </span>
        )}
      </div>

      {channel.collector === "playwright" && (
        <span className="scan-tile__badge" title="Playwright 交互式补采">
          <MousePointerClick size={10} />
        </span>
      )}
    </div>
  );
}

export function ChannelScanGrid({
  dataset,
  phase,
}: {
  dataset: Dataset;
  phase: number;
}) {
  const scanned = CHANNELS.filter(
    (channel) => statusFor(channel, phase) === "done",
  ).length;

  return (
    <section className="scan-section" aria-label="渠道采集状态">
      <div className="section-heading">
        <div>
          <span className="section-kicker">CHANNEL COVERAGE</span>
          <h2>14 个渠道，同时开跑。</h2>
        </div>
        <div className="section-heading__stats">
          <span>
            <strong>{scanned}</strong>/{CHANNELS.length} 完成
          </span>
          <span>
            <strong>{CHANNELS.filter((c) => c.collector === "playwright").length}</strong>{" "}
            Playwright
          </span>
        </div>
      </div>

      <div className="scan-grid">
        {CHANNELS.map((channel, index) => (
          <ScanTile
            channel={channel}
            index={index}
            key={channel.id}
            phase={phase}
            yieldCount={dataset.yields[channel.id] ?? 0}
          />
        ))}
      </div>
    </section>
  );
}
