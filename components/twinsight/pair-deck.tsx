import { Link2, Thermometer } from "lucide-react";
import { ChannelChip } from "./channel-chip";
import type { Dataset, Pair, Signal } from "@/lib/twinsight/types";

function channelsForPair(signals: readonly Signal[], pairId: string) {
  return signals
    .filter((signal) => signal.pairId === pairId)
    .map((signal) => signal.channel);
}

function PairRow({
  dataset,
  index,
  pair,
  visible,
}: {
  dataset: Dataset;
  index: number;
  pair: Pair;
  visible: boolean;
}) {
  const cnChannels = channelsForPair(dataset.cnSignals, pair.id);
  const globalChannels = channelsForPair(dataset.globalSignals, pair.id);

  return (
    <article
      className={`pair-row ${visible ? "is-visible" : ""}`}
      style={{ "--pair-delay": `${index * 140}ms` } as React.CSSProperties}
    >
      <header className="pair-row__head">
        <span className="pair-row__index">{String(index + 1).padStart(2, "0")}</span>
        <div>
          <h3>{pair.title}</h3>
          <p>{pair.fact}</p>
        </div>
        <span className="pair-row__link" aria-hidden="true">
          <Link2 size={15} />
        </span>
      </header>

      <div className="pair-row__body">
        <div className="pair-side pair-side--cn">
          <div className="pair-side__logos">
            {cnChannels.map((id) => (
              <ChannelChip id={id} key={id} size={26} />
            ))}
            <span className="pair-side__tag">国内视角</span>
          </div>
          <p>{pair.cnAngle}</p>
        </div>

        <div className="pair-bridge" aria-hidden="true">
          <span className="pair-bridge__line" />
          <span className="pair-bridge__dot" />
          <span className="pair-bridge__line" />
        </div>

        <div className="pair-side pair-side--global">
          <div className="pair-side__logos">
            {globalChannels.map((id) => (
              <ChannelChip id={id} key={id} size={26} />
            ))}
            <span className="pair-side__tag">海外视角</span>
          </div>
          <p>{pair.globalAngle}</p>
        </div>
      </div>

      <footer className="pair-row__gap">
        <Thermometer size={14} />
        {pair.gap}
      </footer>
    </article>
  );
}

export function PairDeck({
  dataset,
  visible,
}: {
  dataset: Dataset;
  visible: boolean;
}) {
  return (
    <section className="pair-section" aria-label="双球共振事件">
      <div className="section-heading">
        <div>
          <span className="section-kicker">TWIN RESONANCE</span>
          <h2>同一件事，两种讲法。</h2>
        </div>
        <div className="section-heading__stats">
          <span>
            <strong>{dataset.pairs.length}</strong> 组配对事件
          </span>
        </div>
      </div>

      <div className="pair-list">
        {dataset.pairs.map((pair, index) => (
          <PairRow
            dataset={dataset}
            index={index}
            key={pair.id}
            pair={pair}
            visible={visible}
          />
        ))}
      </div>
    </section>
  );
}
