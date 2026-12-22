import { Asterisk } from "./Icons";

export function Marquee({ items }: { items: string[] }) {
  const loop = [...items, ...items.slice(0, 2)];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {[0, 1].map((copy) => (
          <div className="marquee__group" key={copy}>
            {loop.map((item, index) => (
              <span className="marquee__piece" key={`${copy}-${item}-${index}`}>
                <span className="marquee__item">{item}</span>
                <Asterisk className="marquee__star" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
